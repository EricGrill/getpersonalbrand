import { readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import WhatToPutOnAPersonalWebsitePage, { metadata } from "./page"
import { worksheet, worksheetPath } from "./worksheet"

const render = () => renderToStaticMarkup(<WhatToPutOnAPersonalWebsitePage />)

describe("what to put on a personal website article", () => {
  it("covers the five sections in order, each with a job, length, good and weak example and a mistake", () => {
    const html = render()
    const names = ["Hero", "About", "Links", "Selected work", "Contact"]
    const positions = names.map((name) => html.indexOf(`>${name}</h3>`))

    expect(positions.every((position) => position > 0)).toBe(true)
    expect([...positions].sort((a, b) => a - b)).toEqual(positions)
    expect(html.match(/Job: /g)).toHaveLength(5)
    expect(html.match(/>How long</g)).toHaveLength(5)
    expect(html.match(/>Good</g)).toHaveLength(5)
    expect(html.match(/>Weak</g)).toHaveLength(5)
    expect(html.match(/>Common mistake</g)).toHaveLength(5)
  })

  it("says what to leave out and gives variations for three readers", () => {
    const html = render()

    expect(html).toContain("What to leave out")
    expect(html).toContain("Your home address and personal phone number")
    expect(html).toContain("Every project you&#x27;ve ever done")
    expect(html).toContain("Social profiles unrelated to your work")
    for (const reader of ["Job seeker", "Freelancer", "Creator"]) {
      expect(html).toContain(`>${reader}</h3>`)
    }
  })

  it("shows a copyable worksheet and offers the same text as a download", () => {
    const html = render()
    const download = readFileSync(join(process.cwd(), "public", worksheetPath), "utf8")

    expect(html).toContain(`href="${worksheetPath}"`)
    expect(html).toContain("ONE-PAGE PERSONAL WEBSITE WORKSHEET")
    expect(download).toBe(worksheet)
    for (const heading of ["1. HERO", "2. ABOUT", "3. LINKS", "4. SELECTED WORK", "5. CONTACT"]) {
      expect(worksheet).toContain(heading)
    }
  })

  it("links to signup and has article metadata", () => {
    const html = render()

    expect(html).toContain('href="/register"')
    expect(html).toContain("application/ld+json")
    expect(html).toContain("BlogPosting")
    expect(metadata.alternates?.canonical).toBe("/blog/what-to-put-on-a-personal-website")
    expect(metadata.openGraph).toMatchObject({ type: "article" })
    expect(metadata.keywords).toContain("what to put on a personal website")
  })
})
