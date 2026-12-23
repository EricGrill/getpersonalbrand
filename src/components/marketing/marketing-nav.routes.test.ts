import { existsSync, readdirSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { describe, expect, it } from "vitest"
import {
  FOOTER_COLUMNS,
  HEADER_NAV_LINKS,
  MARKETING_ROUTE_FLAGS,
  getFooterColumns,
  getHeaderNavLinks,
  isActiveNavPath,
  type MarketingRouteFlags,
} from "./marketing-nav"

const srcAppDir = fileURLToPath(new URL("../../app", import.meta.url))

function hasAppRoute(route: string): boolean {
  const segments = route.replace(/^\/+|\/+$/g, "").split("/").filter(Boolean)

  function search(dir: string, index: number): boolean {
    if (index === segments.length) {
      if (existsSync(path.join(dir, "page.tsx"))) return true
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        if (entry.isDirectory() && entry.name.startsWith("(") && entry.name.endsWith(")")) {
          if (search(path.join(dir, entry.name), index)) return true
        }
      }
      return false
    }

    const direct = path.join(dir, segments[index])
    if (existsSync(direct) && search(direct, index + 1)) return true

    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory() && entry.name.startsWith("(") && entry.name.endsWith(")")) {
        if (search(path.join(dir, entry.name), index)) return true
      }
    }
    return false
  }

  return search(srcAppDir, 0)
}

const ALL_ENABLED: MarketingRouteFlags = {
  "/features": true,
  "/templates": true,
  "/blog": true,
  "/about": true,
  "/faq": true,
  "/names": true,
  "/contact": true,
  "/terms": true,
  "/privacy": true,
  "/acceptable-use": true,
}

describe("marketing navigation route configuration", () => {
  it("enables only routes that have a real page.tsx in src/app", () => {
    const enabledRoutes = Object.entries(MARKETING_ROUTE_FLAGS)
      .filter(([, enabled]) => enabled)
      .map(([route]) => route)

    expect(enabledRoutes.length).toBeGreaterThan(0)
    for (const route of enabledRoutes) {
      expect(hasAppRoute(route), `Expected src/app page.tsx for enabled route ${route}`).toBe(true)
    }

    // Header brand and auth routes always linked from the header
    for (const coreRoute of ["/", "/login", "/register", "/dashboard"]) {
      expect(hasAppRoute(coreRoute), `Expected src/app page.tsx for core route ${coreRoute}`).toBe(true)
    }
  })

  it("omits disabled routes from default header and footer navigation", () => {
    const disabledRoutes = new Set(
      Object.entries(MARKETING_ROUTE_FLAGS)
        .filter(([, enabled]) => !enabled)
        .map(([route]) => route),
    )

    for (const link of getHeaderNavLinks()) {
      expect(disabledRoutes.has(link.href)).toBe(false)
    }
    for (const column of getFooterColumns()) {
      expect(column.links.length).toBeGreaterThan(0)
      for (const link of column.links) {
        expect(disabledRoutes.has(link.href)).toBe(false)
      }
    }
  })

  it("defines the full header link list in the required order", () => {
    expect(HEADER_NAV_LINKS).toEqual([
      { href: "/features", label: "Features" },
      { href: "/templates", label: "Templates" },
      { href: "/blog", label: "Blog" },
      { href: "/about", label: "About" },
      { href: "/faq", label: "FAQ" },
      { href: "/names", label: "Name finder" },
    ])
    expect(getHeaderNavLinks(ALL_ENABLED)).toEqual(HEADER_NAV_LINKS)
  })

  it("defines all four footer columns and filters out empty columns", () => {
    expect(FOOTER_COLUMNS).toEqual([
      {
        id: "product",
        title: "Product",
        links: [
          { href: "/features", label: "Features" },
          { href: "/templates", label: "Templates" },
          { href: "/names", label: "Name finder" },
          { href: "/faq", label: "FAQ" },
        ],
      },
      {
        id: "resources",
        title: "Resources",
        links: [{ href: "/blog", label: "Blog" }],
      },
      {
        id: "company",
        title: "Company",
        links: [
          { href: "/about", label: "About" },
          { href: "/contact", label: "Contact" },
        ],
      },
      {
        id: "legal",
        title: "Legal",
        links: [
          { href: "/terms", label: "Terms" },
          { href: "/privacy", label: "Privacy" },
          { href: "/acceptable-use", label: "Acceptable use" },
        ],
      },
    ])

    expect(getFooterColumns(ALL_ENABLED)).toEqual(FOOTER_COLUMNS)

    // With default flags, empty columns (Resources, Company) are omitted.
    expect(getFooterColumns().map((column) => column.title)).toEqual([
      "Product",
      "Legal",
    ])
  })

  it("matches active routes cleanly including nested paths and trailing slashes", () => {
    expect(isActiveNavPath("/", "/")).toBe(true)
    expect(isActiveNavPath("/names", "/")).toBe(false)
    expect(isActiveNavPath("/names", "/names")).toBe(true)
    expect(isActiveNavPath("/names/", "/names")).toBe(true)
    expect(isActiveNavPath("/blog/my-post", "/blog")).toBe(true)
    expect(isActiveNavPath("/blogger", "/blog")).toBe(false)
    expect(isActiveNavPath("/privacy?ref=footer", "/privacy")).toBe(true)
    expect(isActiveNavPath(null, "/names")).toBe(false)
    expect(isActiveNavPath(undefined, "/names")).toBe(false)
  })
})
