// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react"
import sharp from "sharp"
import { afterEach, expect, it, vi } from "vitest"
import sitemap from "@/app/sitemap"
import { appUrl } from "@/lib/site-url"
import FeaturesPage, { metadata } from "./page"

vi.mock("@/lib/prisma", () => ({ prisma: { site: { findMany: async () => [] } } }))
vi.mock("next/cache", () => ({ unstable_cache: (load: () => unknown) => load }))

afterEach(cleanup)

it("pairs each feature with an accessible, full-size screenshot", async () => {
  render(<FeaturesPage />)
  const headings = [
    "Templates", "Editor & blocks", "Contact form & inbox", "Privacy & control",
    "Custom domain", "Analytics", "Name finder",
  ]

  for (const name of headings) {
    const section = within(screen.getByRole("region", { name }))
    const image = section.getByRole("img", { name: /.+/ })
    const src = image.getAttribute("src")
    expect(section.getByRole("link", { name: /full-size screenshot/ }).getAttribute("href")).toBe(src)
    const { width, height } = await sharp(`public${src}`).metadata()
    expect(image.getAttribute("width")).toBe(String(width))
    expect(image.getAttribute("height")).toBe(String(height))
  }
})

it("explains how to connect a domain and links to name search and sign-up", () => {
  render(<FeaturesPage />)
  const domain = within(screen.getByRole("region", { name: "Custom domain" }))
  const steps = domain.getAllByRole("listitem").map((step) => step.textContent)
  expect(steps).toEqual([
    expect.stringContaining("Add Domain"),
    expect.stringContaining("A and TXT"),
    expect.stringContaining("Check again"),
  ])
  expect(screen.getByRole("link", { name: "Try the name finder" }).getAttribute("href")).toBe("/names")
  expect(screen.getByRole("link", { name: "Start free" }).getAttribute("href")).toBe("/register")
})

it("lists the canonical features URL in the sitemap even without published sites", async () => {
  const url = appUrl("/features")
  expect(metadata.alternates?.canonical).toBe(url)
  expect((await sitemap()).filter((entry) => entry.url === url)).toHaveLength(1)
})
