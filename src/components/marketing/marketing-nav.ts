export type MarketingRoute =
  | "/features"
  | "/templates"
  | "/blog"
  | "/about"
  | "/faq"
  | "/names"
  | "/contact"
  | "/terms"
  | "/privacy"
  | "/acceptable-use"

export type MarketingRouteFlags = Record<MarketingRoute, boolean>

/**
 * Controls which marketing routes appear in site navigation.
 * Only routes with a live page.tsx should be enabled so nothing in the header,
 * mobile menu, or footer returns 404. Sibling tickets under CHA-8367 flip each
 * route to true when its page ships.
 */
export const MARKETING_ROUTE_FLAGS: MarketingRouteFlags = {
  "/features": false,
  "/templates": false,
  "/blog": false,
  "/about": false,
  "/faq": false,
  "/names": true,
  "/contact": false,
  "/terms": true,
  "/privacy": true,
  "/acceptable-use": true,
}

export interface NavLinkItem {
  href: MarketingRoute
  label: string
}

export interface FooterColumn {
  id: "product" | "resources" | "company" | "legal"
  title: string
  links: readonly NavLinkItem[]
}

export const HEADER_NAV_LINKS: readonly NavLinkItem[] = [
  { href: "/features", label: "Features" },
  { href: "/templates", label: "Templates" },
  { href: "/blog", label: "Blog" },
  { href: "/about", label: "About" },
  { href: "/faq", label: "FAQ" },
  { href: "/names", label: "Name finder" },
]

export const FOOTER_COLUMNS: readonly FooterColumn[] = [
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
]

export function resolveRouteFlags(
  overrides?: Partial<MarketingRouteFlags>,
): MarketingRouteFlags {
  return overrides ? { ...MARKETING_ROUTE_FLAGS, ...overrides } : MARKETING_ROUTE_FLAGS
}

export function getHeaderNavLinks(
  overrides?: Partial<MarketingRouteFlags>,
): NavLinkItem[] {
  const flags = resolveRouteFlags(overrides)
  return HEADER_NAV_LINKS.filter((item) => flags[item.href])
}

export function getFooterColumns(
  overrides?: Partial<MarketingRouteFlags>,
): FooterColumn[] {
  const flags = resolveRouteFlags(overrides)
  return FOOTER_COLUMNS.map((column) => ({
    ...column,
    links: column.links.filter((link) => flags[link.href]),
  })).filter((column) => column.links.length > 0)
}

function normalizePath(path: string): string {
  const withoutQuery = path.split(/[?#]/, 1)[0] ?? ""
  if (withoutQuery.length > 1 && withoutQuery.endsWith("/")) {
    return withoutQuery.slice(0, -1)
  }
  return withoutQuery
}

export function isActiveNavPath(
  pathname: string | null | undefined,
  href: string,
): boolean {
  if (!pathname) return false
  const current = normalizePath(pathname)
  const target = normalizePath(href)
  if (!current || !target) return false
  if (target === "/") return current === "/"
  return current === target || current.startsWith(`${target}/`)
}
