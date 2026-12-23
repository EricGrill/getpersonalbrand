import { describe, expect, it } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import PersonalWebsiteAnalyticsPage, { metadata } from "./page"

describe("personal website analytics article", () => {
  it("covers the four numbers with a likely meaning and one edit for each change", () => {
    const html = renderToStaticMarkup(<PersonalWebsiteAnalyticsPage />)

    expect(html).toContain("The four numbers and what each one tells you")
    for (const name of ["Views", "Link clicks", "Referrers", "Devices"]) {
      expect(html).toContain(`>${name}</h3>`)
    }
    expect(html.match(/Probably: /g)).toHaveLength(12)
    expect(html.match(/Try: /g)).toHaveLength(12)
  })

  it("covers referrers, link order, phone checks and UTM basics from the brief", () => {
    const html = renderToStaticMarkup(<PersonalWebsiteAnalyticsPage />)

    expect(html).toContain("Reading referrers: which links actually send people")
    expect(html).toContain("Expect Direct to be large")
    expect(html).toContain("Link clicks: most important first, unused ones out")
    expect(html).toContain("Move it to the top")
    expect(html).toContain("Remove links with no clicks")
    expect(html).toContain("Devices: if most visitors use a phone, check it on a phone")
    expect(html).toContain("Tagging the links you share: UTM basics")
    expect(html).toContain("utm_source=personal-site")
  })

  it("is honest that the GPB dashboard groups by referring site, not UTM tags", () => {
    const html = renderToStaticMarkup(<PersonalWebsiteAnalyticsPage />)

    expect(html).toContain("groups visits by the referring site")
    expect(html).toContain("won&#x27;t add a separate row for each tag")
  })

  it("links to the dashboard, signup and home page, and has article metadata", () => {
    const html = renderToStaticMarkup(<PersonalWebsiteAnalyticsPage />)

    expect(html).toContain('href="/register"')
    expect(html).toContain('href="/analytics"')
    expect(html).toContain("Know what resonates")
    expect(html).toContain("application/ld+json")
    expect(html).toContain("BlogPosting")
    expect(metadata.alternates?.canonical).toBe("/blog/personal-website-analytics")
    expect(metadata.openGraph).toMatchObject({ type: "article" })
    expect(metadata.keywords).toContain("personal website analytics")
  })
})
