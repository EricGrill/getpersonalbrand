import { describe, expect, it } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import CreatorMediaKitPage, { metadata } from "./page"

describe("creator media kit article", () => {
  it("answers what brands need and maps the one-page layout to GPB blocks", () => {
    const html = renderToStaticMarkup(<CreatorMediaKitPage />)

    expect(html).toContain("How to build a creator media kit as a page on your own site")
    expect(html).toContain("What brands look for in a creator media kit")
    expect(html).toContain("Audience fit")
    expect(html).toContain("Engagement and typical performance")
    expect(html).toContain("Relevant past partnerships")
    expect(html).toContain("Rates or a clear pricing next step")
    expect(html).toContain("A reliable contact route")
    expect(html).toContain("Hero: identify yourself and your niche")
    expect(html).toContain("About: introduce the audience and dated metrics")
    expect(html).toContain("Portfolio: turn past work into short case studies")
    expect(html).toContain("Links: make platform checks easy")
    expect(html).toContain("Contact: close with a partnership inquiry")
  })

  it("states product limits and explains honest metrics, PDFs, and analytics", () => {
    const html = renderToStaticMarkup(<CreatorMediaKitPage />)

    expect(html).toContain("does not currently have a dedicated stats block or automatic social metric syncing")
    expect(html).toContain("Put dated metrics in About text or Portfolio descriptions")
    expect(html).toContain("Do not turn 8,742 into 9,000 or 3.27% into 4%")
    expect(html).toContain("Checked December 16, 2026")
    expect(html).toContain("does not currently provide a one-click media kit PDF export")
    expect(html).toContain("Keep a PDF only for forms that need an upload")
    expect(html).toContain("Watch page views after each pitch")
    expect(html).toContain("Analytics cannot identify a specific brand or recipient")
  })

  it("covers work without paid partnerships, pricing options, and the reader action", () => {
    const html = renderToStaticMarkup(<CreatorMediaKitPage />)

    expect(html).toContain("No paid partnerships yet?")
    expect(html).toContain("clearly labeled spec project")
    expect(html).toContain("Rates on request")
    expect(html).toContain('href="/"')
    expect(html).toContain("free GetPersonalBrand site")
    expect(html).toContain('href="/register"')
    expect(html).toContain("Start your free media kit site")
  })

  it("renders article metadata and structured data", () => {
    const html = renderToStaticMarkup(<CreatorMediaKitPage />)

    expect(html).toContain("application/ld+json")
    expect(html).toContain("BlogPosting")
    expect(html).toContain("2026-12-16")
    expect(metadata.alternates?.canonical).toBe("/blog/creator-media-kit")
    expect(metadata.openGraph).toMatchObject({ type: "article" })
    expect(metadata.keywords).toContain("creator media kit")
  })
})
