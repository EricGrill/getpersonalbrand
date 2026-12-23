// @vitest-environment jsdom
import React from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { cleanup, render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { usePathname } from "next/navigation"
import { MarketingHeaderNav } from "./marketing-header-nav"
import { MarketingFooter } from "./marketing-footer"
import {
  FOOTER_COLUMNS,
  HEADER_NAV_LINKS,
  getFooterColumns,
  getHeaderNavLinks,
} from "./marketing-nav"

vi.mock("next/navigation", () => ({
  usePathname: vi.fn(),
}))

beforeEach(() => {
  vi.resetAllMocks()
  vi.mocked(usePathname).mockReturnValue("/")
})

afterEach(() => {
  cleanup()
})

describe("MarketingHeaderNav", () => {
  it("renders only currently enabled links by default when signed out", () => {
    render(<MarketingHeaderNav signedIn={false} />)

    const mainNav = screen.getByRole("navigation", { name: "Main navigation" })
    const links = within(mainNav).getAllByRole("link")
    expect(links.map((link) => link.textContent)).toEqual(
      getHeaderNavLinks().map((item) => item.label),
    )
    expect(within(mainNav).getByRole("link", { name: "Name finder" }).getAttribute("href")).toBe("/names")
    expect(within(mainNav).queryByRole("link", { name: "Features" })).toBeNull()
    expect(within(mainNav).queryByRole("link", { name: "Blog" })).toBeNull()

    expect(screen.getAllByRole("link", { name: "Sign in" })[0].getAttribute("href")).toBe("/login")
    expect(screen.getAllByRole("link", { name: /Start free/ })[0].getAttribute("href")).toBe("/register")
    expect(screen.queryByRole("navigation", { name: "Mobile navigation" })).toBeNull()
  })

  it("renders Dashboard instead of Sign in / Start free when signed in", async () => {
    const user = userEvent.setup()
    render(<MarketingHeaderNav signedIn={true} />)

    expect(screen.getAllByRole("link", { name: /Dashboard/ })[0].getAttribute("href")).toBe("/dashboard")
    expect(screen.queryByRole("link", { name: "Sign in" })).toBeNull()
    expect(screen.queryByRole("link", { name: /Start free/ })).toBeNull()

    await user.click(screen.getByRole("button", { name: "Open navigation menu" }))
    const mobileNav = screen.getByRole("navigation", { name: "Mobile navigation" })
    expect(within(mobileNav).getByRole("link", { name: /Dashboard/ }).getAttribute("href")).toBe("/dashboard")
    expect(within(mobileNav).queryByRole("link", { name: "Sign in" })).toBeNull()
  })

  it("renders all six header links in order in both desktop and mobile menus when enabled", async () => {
    const user = userEvent.setup()
    render(<MarketingHeaderNav signedIn={false} navLinks={HEADER_NAV_LINKS} />)

    const mainNav = screen.getByRole("navigation", { name: "Main navigation" })
    expect(within(mainNav).getAllByRole("link").map((el) => el.textContent)).toEqual([
      "Features",
      "Templates",
      "Blog",
      "About",
      "FAQ",
      "Name finder",
    ])

    await user.click(screen.getByRole("button", { name: "Open navigation menu" }))
    const mobileNav = screen.getByRole("navigation", { name: "Mobile navigation" })
    const mobileHrefs = within(mobileNav)
      .getAllByRole("link")
      .map((el) => el.getAttribute("href"))

    expect(mobileHrefs).toEqual([
      "/features",
      "/templates",
      "/blog",
      "/about",
      "/faq",
      "/names",
      "/login",
      "/register",
    ])
  })

  it("marks the active page with aria-current='page' in desktop and mobile nav", async () => {
    const user = userEvent.setup()
    vi.mocked(usePathname).mockReturnValue("/blog/personal-website-guide")

    render(<MarketingHeaderNav signedIn={false} navLinks={HEADER_NAV_LINKS} />)

    const mainNav = screen.getByRole("navigation", { name: "Main navigation" })
    expect(within(mainNav).getByRole("link", { name: "Blog" }).getAttribute("aria-current")).toBe("page")
    expect(within(mainNav).getByRole("link", { name: "Name finder" }).getAttribute("aria-current")).toBeNull()

    await user.click(screen.getByRole("button", { name: "Open navigation menu" }))
    const mobileNav = screen.getByRole("navigation", { name: "Mobile navigation" })
    expect(within(mobileNav).getByRole("link", { name: "Blog" }).getAttribute("aria-current")).toBe("page")
    expect(within(mobileNav).getByRole("link", { name: "Features" }).getAttribute("aria-current")).toBeNull()
  })

  it("supports keyboard toggle, tabbing into mobile links, Escape to close, and focus restoration", async () => {
    const user = userEvent.setup()
    render(<MarketingHeaderNav signedIn={false} navLinks={HEADER_NAV_LINKS} />)

    const toggleButton = screen.getByRole("button", { name: "Open navigation menu" })
    expect(toggleButton.getAttribute("aria-expanded")).toBe("false")
    expect(toggleButton.getAttribute("aria-controls")).toBe("marketing-mobile-menu")

    toggleButton.focus()
    expect(document.activeElement).toBe(toggleButton)

    // Open with Enter
    await user.keyboard("{Enter}")
    expect(toggleButton.getAttribute("aria-expanded")).toBe("true")
    const mobileNav = screen.getByRole("navigation", { name: "Mobile navigation" })
    expect(mobileNav.id).toBe("marketing-mobile-menu")

    // Tab moves directly into the first mobile menu link
    await user.tab()
    expect(document.activeElement).toBe(within(mobileNav).getByRole("link", { name: "Features" }))

    // Escape closes the mobile menu and restores focus to the toggle button
    await user.keyboard("{Escape}")
    expect(screen.queryByRole("navigation", { name: "Mobile navigation" })).toBeNull()
    expect(toggleButton.getAttribute("aria-expanded")).toBe("false")
    expect(document.activeElement).toBe(toggleButton)

    // Space also opens the mobile menu
    await user.keyboard(" ")
    expect(toggleButton.getAttribute("aria-expanded")).toBe("true")
    expect(screen.getByRole("navigation", { name: "Mobile navigation" })).toBeTruthy()
  })

  it("closes the mobile menu when a link is clicked, outside is clicked, or pathname changes", async () => {
    const user = userEvent.setup()
    const { rerender } = render(
      <div>
        <MarketingHeaderNav signedIn={false} navLinks={HEADER_NAV_LINKS} />
        <button type="button">Outside target</button>
      </div>,
    )

    // Click link closes menu
    await user.click(screen.getByRole("button", { name: "Open navigation menu" }))
    const mobileNav = screen.getByRole("navigation", { name: "Mobile navigation" })
    await user.click(within(mobileNav).getByRole("link", { name: "Name finder" }))
    expect(screen.queryByRole("navigation", { name: "Mobile navigation" })).toBeNull()

    // Click outside closes menu
    await user.click(screen.getByRole("button", { name: "Open navigation menu" }))
    expect(screen.getByRole("navigation", { name: "Mobile navigation" })).toBeTruthy()
    await user.click(screen.getByRole("button", { name: "Outside target" }))
    expect(screen.queryByRole("navigation", { name: "Mobile navigation" })).toBeNull()

    // Route change closes menu automatically
    await user.click(screen.getByRole("button", { name: "Open navigation menu" }))
    expect(screen.getByRole("navigation", { name: "Mobile navigation" })).toBeTruthy()
    vi.mocked(usePathname).mockReturnValue("/names")
    rerender(
      <div>
        <MarketingHeaderNav signedIn={false} navLinks={HEADER_NAV_LINKS} />
        <button type="button">Outside target</button>
      </div>,
    )
    expect(screen.queryByRole("navigation", { name: "Mobile navigation" })).toBeNull()
  })
})

describe("MarketingFooter", () => {
  it("renders only columns with enabled links by default", () => {
    render(<MarketingFooter />)

    const footerNav = screen.getByRole("navigation", { name: "Footer navigation" })
    const headings = within(footerNav).getAllByRole("heading", { level: 2 })
    expect(headings.map((h) => h.textContent)).toEqual(
      getFooterColumns().map((column) => column.title),
    )

    expect(within(footerNav).getByRole("link", { name: "Name finder" }).getAttribute("href")).toBe("/names")
    expect(within(footerNav).getByRole("link", { name: "Terms" }).getAttribute("href")).toBe("/terms")
    expect(within(footerNav).getByRole("link", { name: "Privacy" }).getAttribute("href")).toBe("/privacy")
    expect(within(footerNav).getByRole("link", { name: "Acceptable use" }).getAttribute("href")).toBe("/acceptable-use")

    expect(within(footerNav).queryByRole("heading", { name: "Resources" })).toBeNull()
    expect(within(footerNav).queryByRole("heading", { name: "Company" })).toBeNull()
    expect(within(footerNav).queryByRole("link", { name: "Features" })).toBeNull()
  })

  it("renders all four columns and links when all routes are enabled and marks the active page", () => {
    vi.mocked(usePathname).mockReturnValue("/privacy")
    render(<MarketingFooter columns={FOOTER_COLUMNS} />)

    const footerNav = screen.getByRole("navigation", { name: "Footer navigation" })
    expect(within(footerNav).getAllByRole("heading", { level: 2 }).map((h) => h.textContent)).toEqual([
      "Product",
      "Resources",
      "Company",
      "Legal",
    ])

    const expectedLinks: Array<[string, string]> = [
      ["Features", "/features"],
      ["Templates", "/templates"],
      ["Name finder", "/names"],
      ["FAQ", "/faq"],
      ["Blog", "/blog"],
      ["About", "/about"],
      ["Contact", "/contact"],
      ["Terms", "/terms"],
      ["Privacy", "/privacy"],
      ["Acceptable use", "/acceptable-use"],
    ]

    for (const [label, href] of expectedLinks) {
      const link = within(footerNav).getByRole("link", { name: label })
      expect(link.getAttribute("href")).toBe(href)
      expect(link.getAttribute("aria-current")).toBe(href === "/privacy" ? "page" : null)
    }
  })
})
