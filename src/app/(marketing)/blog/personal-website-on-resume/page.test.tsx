import { describe, expect, it } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import PersonalWebsiteOnResumePage, { metadata } from "./page"

describe("personal website on resume article", () => {
  it("is honest about when a site helps and when to leave it off", () => {
    const html = renderToStaticMarkup(<PersonalWebsiteOnResumePage />)

    expect(html).toContain("When a personal website helps, and when it doesn&#x27;t")
    expect(html).toContain(">It helps when</h3>")
    expect(html).toContain(">Leave it off when</h3>")
    expect(html).toContain("A site rarely gets you an interview on its own")
  })

  it("gives exact placements with link text for each", () => {
    const html = renderToStaticMarkup(<PersonalWebsiteOnResumePage />)

    for (const place of [
      "Resume header",
      "LinkedIn contact info",
      "LinkedIn Featured section",
      "Email signature",
      "Application form fields",
    ]) {
      expect(html).toContain(`>${place}</h3>`)
    }
    expect(html.match(/>Link text<\/dt>/g)).toHaveLength(5)
    expect(html).toContain("Portfolio: jordanlee.com")
  })

  it("covers the first 10 seconds and how to tell whether anyone opened it", () => {
    const html = renderToStaticMarkup(<PersonalWebsiteOnResumePage />)

    expect(html).toContain("What a recruiter should see in the first 10 seconds")
    expect(html).toContain("How to tell whether anyone opened it")
    for (const signal of ["Views around the day you applied", "Referrers", "Countries and devices", "Link clicks"]) {
      expect(html).toContain(`>${signal}</h3>`)
    }
    expect(html).toContain("visitors are anonymous")
  })

  it("is honest that the GPB dashboard groups by referring site, not link tags", () => {
    const html = renderToStaticMarkup(<PersonalWebsiteOnResumePage />)

    expect(html).toContain("groups visits by the referring site")
    expect(html).toContain("won&#x27;t get its own row there")
  })

  it("links to signup, analytics and the home page, and has article metadata", () => {
    const html = renderToStaticMarkup(<PersonalWebsiteOnResumePage />)

    expect(html).toContain('href="/register"')
    expect(html).toContain('href="/analytics"')
    expect(html).toContain("Know what resonates")
    expect(html).toContain("application/ld+json")
    expect(html).toContain("BlogPosting")
    expect(metadata.alternates?.canonical).toBe("/blog/personal-website-on-resume")
    expect(metadata.openGraph).toMatchObject({ type: "article" })
    expect(metadata.keywords).toContain("personal website on resume")
  })
})
