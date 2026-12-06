import { describe, expect, it } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import ShowUpOnGooglePage, { metadata } from "./page"

describe("name search visibility article", () => {
  it("renders the complete 30-minute checklist and initial search audit", () => {
    const html = renderToStaticMarkup(<ShowUpOnGooglePage />)

    expect(html).toContain("How to show up on Google when someone searches your name")
    expect(html).toContain("Your 30-minute name-search checklist")
    expect(html).toContain("Minutes 0 to 5")
    expect(html).toContain("Minutes 27 to 30")
    expect(html).toContain("Open a private browser window")
    expect(html).toContain("Google and Bing")
    expect(html).toContain("Make one clear home base")
    expect(html).toContain("Use the same identity signals")
    expect(html).toContain("Connect your profiles and site")
    expect(html).toContain("connect your other active profiles")
  })

  it("covers common names, profile links, and GPB discovery without ranking promises", () => {
    const html = renderToStaticMarkup(<ShowUpOnGooglePage />)

    expect(html).toContain("How to stand out when you have a common name")
    expect(html).toContain("Jordan Lee, UX designer in Portland")
    expect(html).toContain("Jordan M. Lee")
    expect(html).toContain("established handle")
    expect(html).toContain("included in the GetPersonalBrand sitemap")
    expect(html).toContain("preferred page address")
    expect(html).toContain("They do not guarantee indexing, a particular position")
    expect(html).toContain('href="/register"')
  })

  it("explains Search Console verification, indexing delays, and article metadata", () => {
    const html = renderToStaticMarkup(<ShowUpOnGooglePage />)

    expect(html).toContain("Google Search Console")
    expect(html).toContain("prove ownership")
    expect(html).toContain("Request indexing")
    expect(html).toContain("can take a week or two")
    expect(html).toContain("temporary noindex instruction for their first 24 hours")
    expect(html).toContain("application/ld+json")
    expect(html).toContain("BlogPosting")
    expect(metadata.alternates?.canonical).toBe("/blog/how-to-show-up-on-google-when-someone-searches-your-name")
    expect(metadata.openGraph).toMatchObject({ type: "article" })
  })
})
