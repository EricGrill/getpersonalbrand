import { describe, expect, it } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import LinktreeAlternativesWithPortfolioPage, { metadata } from "./page"

describe("Linktree alternatives with portfolio article", () => {
  it("renders the decision guide, dated comparison, and migration steps", () => {
    const html = renderToStaticMarkup(<LinktreeAlternativesWithPortfolioPage />)

    expect(html).toContain("Which Linktree alternative with a portfolio fits your work?")
    expect(html).toContain("Features and prices checked December 4, 2026")
    expect(html).toContain("LittleLink")
    expect(html).toContain("Beacons")
    expect(html).toContain("POTOFU")
    expect(html).toContain("Carrd")
    expect(html).toContain("Jingle Bio")
    expect(html).toContain("GetPersonalBrand")
    expect(html).toContain("About section")
    expect(html).toContain("Portfolio images")
    expect(html).toContain("Contact form")
    expect(html).toContain("Custom domain")
    expect(html).toContain("Analytics")
    expect(html).toContain("Free plan")
    expect(html).toContain("Where GetPersonalBrand does not fit")
    expect(html).toContain("How to move without breaking the link already in your bio")
    expect(html).toContain("Build the replacement before touching your bio")
    expect(html).toContain("Retire the old page only after the dust settles")
  })

  it("links the reader action and discloses the publisher and research method", () => {
    const html = renderToStaticMarkup(<LinktreeAlternativesWithPortfolioPage />)

    expect(html).toContain('href="/register"')
    expect(html).toContain('href="/"')
    expect(html).toContain("GetPersonalBrand publishes this guide")
    expect(html).toContain("documentation-based review")
    expect(html).toContain("https://beacons.ai/i/pricing")
    expect(html).toContain("https://potofu.me/help")
    expect(html).toContain("https://carrd.co/pro")
    expect(html).toContain("https://jingle.bio/")
  })

  it("publishes search metadata and BlogPosting structured data", () => {
    const html = renderToStaticMarkup(<LinktreeAlternativesWithPortfolioPage />)

    expect(metadata.alternates?.canonical).toBe("/blog/linktree-alternatives-with-portfolio")
    expect(metadata.openGraph).toMatchObject({ type: "article" })
    expect(html).toContain("application/ld+json")
    expect(html).toContain("BlogPosting")
    expect(html).toContain("2026-12-04")
  })
})
