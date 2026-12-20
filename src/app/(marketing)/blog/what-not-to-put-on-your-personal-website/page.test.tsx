import { describe, expect, it } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import WhatNotToPutOnYourPersonalWebsitePage, { metadata } from "./page"

const render = () => renderToStaticMarkup(<WhatNotToPutOnYourPersonalWebsitePage />)

describe("what not to put on your personal website article", () => {
  it("answers the reader question with a 10-item checklist and a replacement for each item", () => {
    const html = render()
    const items = [
      "Your street address",
      "Your personal phone number",
      "Your full birthday",
      "Your primary email address",
      "Photos that still contain location data",
      "Your daily schedule or routine",
      "Government IDs, account numbers, and security answers",
      "Other people’s details without permission",
      "Confidential client work",
      "Travel dates and empty-house signals",
    ]
    const positions = items.map((item) => html.indexOf(`>${item}</h3>`))

    expect(html).toContain("What not to put on your personal website: a privacy checklist before you publish")
    expect(html).toContain("what personal info is unsafe to put on your website")
    expect(positions.every((position) => position > 0)).toBe(true)
    expect([...positions].sort((a, b) => a - b)).toEqual(positions)
    expect(html.match(/Do this instead:/g)).toHaveLength(10)
    expect(html).toContain("Publish the city or region")
    expect(html).toContain("Use a contact form")
    expect(html).toContain("publish a separate email alias")
  })

  it("covers photo metadata, other people, unpublishing, and cached copies", () => {
    const html = render()

    expect(html).toContain("Strip photo location before you upload")
    expect(html).toContain("does not strip location metadata")
    expect(html).toContain("Clients")
    expect(html).toContain("Kids")
    expect(html).toContain("Colleagues")
    expect(html).toContain("permission")
    expect(html).toContain("confidential")
    expect(html).toContain("Unpublish")
    expect(html).toContain("cached copies")
    expect(html).toContain("https://developers.google.com/search/docs/crawling-indexing/remove-information")
    expect(html).toContain("https://support.google.com/webmasters/answer/7041154?hl=en")
  })

  it("links the acceptable-use and report pages and stays off legal advice", () => {
    const html = render()

    expect(html).toContain('href="/acceptable-use"')
    expect(html).toContain('href="/report"')
    expect(html).toContain("https://www.cisa.gov/news-events/news/guidelines-publishing-information-online")
    expect(html).toContain("https://www.techsafety.org/privacyconsiderationsonlinecontent")
    expect(html).toContain("It is not legal advice")
    expect(html).toContain('href="/register"')
  })

  it("includes canonical, article, and structured metadata", () => {
    const html = render()

    expect(metadata.alternates?.canonical).toBe("/blog/what-not-to-put-on-your-personal-website")
    expect(metadata.keywords).toContain("what not to put on your personal website")
    expect(metadata.openGraph).toMatchObject({
      type: "article",
      url: "https://getpersonalbrand.com/blog/what-not-to-put-on-your-personal-website",
      publishedTime: "2026-12-20T00:00:00.000Z",
    })
    expect(html).toContain("application/ld+json")
    expect(html).toContain("BlogPosting")
  })
})
