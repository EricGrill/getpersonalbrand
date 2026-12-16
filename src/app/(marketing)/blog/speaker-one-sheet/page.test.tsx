import { describe, expect, it } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import SpeakerOneSheetPage, { metadata } from "./page"

describe("speaker one-sheet article", () => {
  it("answers the page versus PDF question and covers the first-ten-second checks", () => {
    const html = renderToStaticMarkup(<SpeakerOneSheetPage />)

    expect(html).toContain("Speaker page vs. speaker one sheet: build the page organizers check")
    expect(html).toContain("Start with one public speaker page")
    expect(html).toContain("Speaker page or speaker one-sheet?")
    expect(html).toContain("What organizers need in the first 10 seconds")
    expect(html).toContain("Who are you?")
    expect(html).toContain("What can you speak about?")
    expect(html).toContain("Who is each talk for?")
    expect(html).toContain("Can you hold a room or a conversation?")
    expect(html).toContain("How does someone book you?")
  })

  it("maps the requested layout to existing blocks and gives honest advice to new speakers", () => {
    const html = renderToStaticMarkup(<SpeakerOneSheetPage />)

    expect(html).toContain("Hero: headshot, name, and useful title")
    expect(html).toContain("About: a short third-person bio")
    expect(html).toContain("Portfolio: talks and recordings")
    expect(html).toContain("Contact: a booking form with context")
    expect(html).toContain("Hero, About, Portfolio, and Contact blocks")
    expect(html).toContain("meetup lightning talk")
    expect(html).toContain("Label it honestly as a sample")
    expect(html).toContain("does not currently embed audio or video players")
  })

  it("includes specific topic blurbs, PDF synchronization, and podcast logistics", () => {
    const html = renderToStaticMarkup(<SpeakerOneSheetPage />)

    expect(html).toContain("Write two or three topic blurbs an organizer can use")
    expect(html).toContain("Your first open source contribution, without the guesswork")
    expect(html).toContain("Audience:")
    expect(html).toContain("Takeaways:")
    expect(html).toContain("When you still need a PDF one-sheet")
    expect(html).toContain("How to keep the PDF and page in sync")
    expect(html).toContain("Make the web page your source of truth")
    expect(html).toContain("For podcast guests, add recording logistics")
    expect(html).toContain("Your time zone, general availability")
    expect(html).toContain("Your speaker page launch checklist")
    expect(html).toContain('href="/register"')
    expect(html).toContain("Create your free speaker page")
  })

  it("renders search metadata and article structured data", () => {
    const html = renderToStaticMarkup(<SpeakerOneSheetPage />)

    expect(html).toContain("application/ld+json")
    expect(html).toContain("BlogPosting")
    expect(html).toContain("2026-12-16")
    expect(metadata.alternates?.canonical).toBe("/blog/speaker-one-sheet")
    expect(metadata.openGraph).toMatchObject({ type: "article" })
    expect(metadata.keywords).toContain("speaker one sheet")
    expect(metadata.description).toContain("speaker one sheet")
  })
})
