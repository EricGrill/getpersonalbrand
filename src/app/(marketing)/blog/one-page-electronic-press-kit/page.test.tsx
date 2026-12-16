import { describe, expect, it } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import ElectronicPressKitPage, { metadata } from "./page"

describe("one-page electronic press kit article", () => {
  it("answers what bookers and press need and maps the EPK to GPB blocks", () => {
    const html = renderToStaticMarkup(<ElectronicPressKitPage />)

    expect(html).toContain("How to make a one-page electronic press kit for your music")
    expect(html).toContain("What bookers and press check first")
    expect(html).toContain("A short, specific bio")
    expect(html).toContain("One best track")
    expect(html).toContain("A live video")
    expect(html).toContain("Upcoming shows")
    expect(html).toContain("A booking contact")
    expect(html).toContain("Hero: identify yourself in five seconds")
    expect(html).toContain("About: offer a short bio and a long bio")
    expect(html).toContain("Links: connect the music and video you already host")
    expect(html).toContain("Portfolio: show proof and press assets")
    expect(html).toContain("Contact: make the next step obvious")
  })

  it("states the media limitation and covers downloads, PDFs, and updates", () => {
    const html = renderToStaticMarkup(<ElectronicPressKitPage />)

    expect(html).toContain("does not currently have an audio or video embed block")
    expect(html).toContain("Spotify and Bandcamp")
    expect(html).toContain("Download hi-res press photos")
    expect(html).toContain("photographer credit")
    expect(html).toContain("Keep a one-page PDF for upload forms")
    expect(html).toContain("festival, grant, and radio forms")
    expect(html).toContain("Update it after every release or tour")
    expect(html).toContain("Export a fresh PDF")
    expect(html).toContain('href="/register"')
    expect(html).toContain("Make your free EPK site")
  })

  it("renders article metadata and structured data", () => {
    const html = renderToStaticMarkup(<ElectronicPressKitPage />)

    expect(html).toContain("application/ld+json")
    expect(html).toContain("BlogPosting")
    expect(html).toContain("2026-12-16")
    expect(metadata.alternates?.canonical).toBe("/blog/one-page-electronic-press-kit")
    expect(metadata.openGraph).toMatchObject({ type: "article" })
    expect(metadata.keywords).toContain("electronic press kit")
  })
})
