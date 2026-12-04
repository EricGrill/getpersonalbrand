import { describe, expect, it } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import HowToWriteAnAboutMePage, { metadata } from "./page"

describe("About Me writing guide", () => {
  it("renders the formula, all three lengths, and fill-in prompts", () => {
    const html = renderToStaticMarkup(<HowToWriteAnAboutMePage />)

    expect(html).toContain("How to write an About Me for a one-page site")
    expect(html).toContain("Who you help")
    expect(html).toContain("What you do")
    expect(html).toContain("Proof")
    expect(html).toContain("Something human")
    expect(html).toContain("12 to 25 words")
    expect(html).toContain("40 to 60 words")
    expect(html).toContain("130 to 170 words")
    expect(html).toContain("I help [audience] achieve [outcome]")
    expect(html).toContain("Copy the formula for each length")
    expect(html).toContain("Your hero, social bio, directory profile, or email signature")
    expect(html).toContain("LinkedIn About section, or speaker bio")
  })

  it("includes before and after examples for a designer, consultant, and student", () => {
    const html = renderToStaticMarkup(<HowToWriteAnAboutMePage />)

    expect(html).toContain("Designer example")
    expect(html).toContain("Consultant example")
    expect(html).toContain("Student example")
    expect((html.match(/Before: broad claims/g) ?? [])).toHaveLength(3)
    expect((html.match(/After: one line/g) ?? [])).toHaveLength(3)
    expect((html.match(/After: short version/g) ?? [])).toHaveLength(3)
    expect((html.match(/After: full version/g) ?? [])).toHaveLength(3)
    expect(html).toContain("49 words")
    expect(html).toContain("52 words")
    expect(html).toContain("54 words")
    expect(html).toContain("152 words")
    expect(html).toContain("159 words")
    expect(html).toContain("155 words")
    expect(html).toContain("fictional examples")
    expect(html).toContain("Do not copy their claims")
  })

  it("covers voice, updates, and the requested reader action", () => {
    const html = renderToStaticMarkup(<HowToWriteAnAboutMePage />)

    expect(html).toContain("Should you use first person or third person?")
    expect(html).toContain("When to update your About Me")
    expect(html).toContain("Review your bio every three months")
    expect(html).toContain("Paste your 150-word version into the About block")
    expect(html).toContain('href="/register"')
  })

  it("publishes search metadata and BlogPosting structured data", () => {
    const html = renderToStaticMarkup(<HowToWriteAnAboutMePage />)

    expect(metadata.alternates?.canonical).toBe("/blog/how-to-write-an-about-me-page")
    expect(metadata.keywords).toContain("how to write an about me page")
    expect(metadata.openGraph).toMatchObject({ type: "article" })
    expect(html).toContain("application/ld+json")
    expect(html).toContain("BlogPosting")
    expect(html).toContain("2026-12-04")
  })
})
