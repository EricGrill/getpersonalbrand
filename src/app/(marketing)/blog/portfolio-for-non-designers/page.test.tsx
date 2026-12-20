import { describe, expect, it } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import PortfolioForNonDesignersPage, { metadata } from "./page"

describe("portfolio for non designers article", () => {
  it("explains why image-heavy templates fail and what to show instead", () => {
    const html = renderToStaticMarkup(<PortfolioForNonDesignersPage />)

    expect(html).toContain("A portfolio when your work isn't visual: PMs, writers, engineers, analysts")
    expect(html).toContain("Why an image-heavy template fails non-visual work")
    expect(html).toContain("The image-heavy template hides the only thing they came to judge")
    expect(html).toContain("Lead with the problem. Name your role. Describe what you did. Report what changed.")
    expect(html).toContain("If you leave it empty, visitors see a placeholder icon")
  })

  it("includes the 5-question card and one worked example per role", () => {
    const html = renderToStaticMarkup(<PortfolioForNonDesignersPage />)

    expect(html).toContain("What problem were you solving?")
    expect(html).toContain("What was your role?")
    expect(html).toContain("What did you actually do?")
    expect(html).toContain("What changed?")
    expect(html).toContain("What can a reviewer inspect?")
    expect(html).toContain("Product manager")
    expect(html).toContain("Writer")
    expect(html).toContain("Engineer")
    expect(html).toContain("Analyst")
    expect(html).toContain("Cut failed first-week setups")
    expect(html).toContain("Rewrite the billing help article")
    expect(html).toContain("Make password reset links expire safely")
    expect(html).toContain("Find the weekly report nobody trusted")
    expect(html).toContain("These examples are fictional")
  })

  it("covers image substitutes, NDA work, project count, and the reader action", () => {
    const html = renderToStaticMarkup(<PortfolioForNonDesignersPage />)

    expect(html).toContain("A before-and-after metric")
    expect(html).toContain("A document excerpt")
    expect(html).toContain("A diagram")
    expect(html).toContain("A repository screenshot")
    expect(html).toContain("Say under NDA in the card title")
    expect(html).toContain("Fictional under-NDA card")
    expect(html).toContain("Show three to five projects, not twenty")
    expect(html).toContain("allows up to 24 Portfolio projects")
    expect(html).toContain('href="/register"')
    expect(html).toContain("Build a free site and add Portfolio case-study cards.")
    expect(html).toContain("The Portfolio block is the case-study card")
  })

  it("renders article metadata and structured data", () => {
    const html = renderToStaticMarkup(<PortfolioForNonDesignersPage />)

    expect(html).toContain("application/ld+json")
    expect(html).toContain("BlogPosting")
    expect(html).toContain("2026-12-20")
    expect(metadata.alternates?.canonical).toBe("/blog/portfolio-for-non-designers")
    expect(metadata.openGraph).toMatchObject({ type: "article" })
    expect(metadata.keywords).toContain("portfolio for non designers")
  })
})
