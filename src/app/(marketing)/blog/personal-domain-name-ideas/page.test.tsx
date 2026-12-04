import { describe, expect, it } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import PersonalDomainNameIdeasPage, { metadata } from "./page"

describe("personal domain name ideas article", () => {
  it("renders nine distinct options and the extension comparison", () => {
    const html = renderToStaticMarkup(<PersonalDomainNameIdeasPage />)

    expect(html).toContain("YourName.com is taken: 9 personal domain name ideas")
    expect(html).toContain("jordanmarielee.com")
    expect(html).toContain("jordanmlee.com")
    expect(html).toContain("jordanleewrites.com")
    expect(html).toContain("jordanleestudio.com")
    expect(html).toContain("drjordanlee.com")
    expect(html).toContain("madebyjordanlee.com")
    expect(html).toContain("jordanlee.me")
    expect(html).toContain("jordanlee.co")
    expect(html).toContain("jordanlee.net")
    expect(html).toContain(".com vs. .me, .co, and other extensions")
    expect(html).toContain(".name")
    expect(html).toContain(".blog")
    expect(html).toContain("Compare renewal cost, not just the first-year offer")
    expect(html).toContain("None is a claim that the domain is available")
  })

  it("covers practical tests and publishing before a domain purchase", () => {
    const html = renderToStaticMarkup(<PersonalDomainNameIdeasPage />)

    expect(html).toContain("The one-listen spelling test")
    expect(html).toContain("The future-work test")
    expect(html).toContain("You can publish before you buy a domain")
    expect(html).toContain("you do not need to rebuild it")
    expect(html).toContain('href="/#your-address"')
    expect(html).toContain('href="/register"')
    expect(html).toContain("Publish on your free address")
  })

  it("publishes search metadata and BlogPosting structured data", () => {
    const html = renderToStaticMarkup(<PersonalDomainNameIdeasPage />)

    expect(metadata.alternates?.canonical).toBe("/blog/personal-domain-name-ideas")
    expect(metadata.openGraph).toMatchObject({ type: "article" })
    expect(html).toContain("application/ld+json")
    expect(html).toContain("BlogPosting")
    expect(html).toContain("2026-12-04")
  })
})
