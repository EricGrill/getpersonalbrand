// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest"
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import { MarketingHeader } from "@/components/marketing/marketing-header"
import { MarketingFooter } from "@/components/marketing/marketing-footer"
import { appUrl } from "@/lib/site-url"
import sitemap from "@/app/sitemap"
import FaqPage from "./faq/page"
import PricingPage from "./pricing/page"

vi.mock("next-auth", () => ({ getServerSession: async () => null }))
vi.mock("@/lib/auth", () => ({ authOptions: {} }))
vi.mock("@/lib/prisma", () => ({ prisma: { site: { findMany: async () => [] } } }))
vi.mock("next/cache", () => ({ unstable_cache: (fn: () => unknown) => fn }))

afterEach(cleanup)

describe("FAQ and pricing", () => {
  it("links pricing to the open free answer and lets readers expand other answers", () => {
    const { unmount } = render(<PricingPage />)
    const href = screen.getByRole("link", { name: "Read the FAQ" }).getAttribute("href")
    expect(href).toBe("/faq#free")
    unmount()

    render(<FaqPage />)
    const free = screen.getByText(/really free/i).closest("details")
    expect(free?.id).toBe("free")
    expect(free?.open).toBe(true)
    const domains = screen.getByText(/do i need to buy a domain/i)
    expect(domains.closest("details")?.open).toBe(false)
    fireEvent.click(domains)
    expect(domains.closest("details")?.open).toBe(true)
    expect(screen.getByRole("link", { name: /find an available name/i }).getAttribute("href")).toBe("/names")
    fireEvent.click(domains)
    expect(domains.closest("details")?.open).toBe(false)
  })

  it("lists both public pages in the header, footer and sitemap", async () => {
    render(<>{await MarketingHeader()}<MarketingFooter /></>)
    const urls = (await sitemap()).map(({ url }) => url)
    for (const [name, path] of [["FAQ", "/faq"], ["Pricing", "/pricing"]]) {
      for (const role of ["banner", "contentinfo"]) {
        const nav = within(screen.getByRole(role)).getByRole("navigation")
        expect(within(nav).getByRole("link", { name }).getAttribute("href")).toBe(path)
      }
      expect(urls).toContain(appUrl(path))
    }
  })
})
