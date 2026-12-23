// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react"
import { afterEach, expect, it, vi } from "vitest"
import sitemap from "@/app/sitemap"
import { appUrl } from "@/lib/site-url"
import MarketingLayout from "../layout"
import PrivacyPage from "../privacy/page"
import TermsPage from "../terms/page"
import ContactPage, { metadata } from "./page"

vi.mock("@/components/marketing/marketing-header", () => ({
  MarketingHeader: () => null,
  BrandMark: () => null,
}))
vi.mock("@/lib/prisma", () => ({ prisma: {} }))
vi.mock("next/cache", () => ({ unstable_cache: () => async () => [] }))

afterEach(cleanup)

it("shows the same public email on Contact and in the marketing footer", () => {
  render(<MarketingLayout><ContactPage /></MarketingLayout>)
  const main = within(screen.getByRole("main"))
  const footer = within(screen.getByRole("contentinfo"))
  const address = main.getByRole("link", { name: /@/ }).textContent
  expect(address).toMatch(/^\S+@\S+\.\S+$/)
  for (const section of [main, footer]) {
    expect(section.getByRole("link", { name: address }).getAttribute("href")).toBe(`mailto:${address}`)
  }
  expect(footer.getByRole("link", { name: "Contact" }).getAttribute("href")).toBe("/contact")
})

it.each([PrivacyPage, TermsPage])("links every policy support reference to Contact in %s", (Page) => {
  render(<Page />)
  const references = screen.getAllByRole("link", { name: "support channel" })
  expect(references).toHaveLength(Page === PrivacyPage ? 2 : 1)
  for (const link of references) expect(link.getAttribute("href")).toBe("/contact")
})

it("includes the canonical Contact route in the sitemap", async () => {
  expect(metadata.alternates?.canonical).toBe(appUrl("/contact"))
  expect((await sitemap()).map((entry) => entry.url)).toContain(appUrl("/contact"))
})
