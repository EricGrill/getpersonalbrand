// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest"
import { cleanup, render, screen } from "@testing-library/react"
import AboutPage, { metadata } from "./page"
import { aboutJsonLd } from "@/lib/about"

afterEach(cleanup)

describe("/about", () => {
  it("explains why the site exists, what it does, why it's free and links to Privacy", () => {
    render(<AboutPage />)
    for (const heading of ["Why we built it", "What it does", "Why it's free", "Your data"]) {
      expect(screen.getByRole("heading", { name: heading })).toBeTruthy()
    }
    expect(screen.getByRole("link", { name: "Privacy Policy" }).getAttribute("href")).toBe("/privacy")
    expect(screen.getByRole("link", { name: "Terms of Service" }).getAttribute("href")).toBe("/terms")
    expect(document.body.textContent).not.toMatch(/free forever/i)
    expect(document.body.textContent).not.toMatch(/Last updated/)
  })

  it("has metadata and AboutPage/Organization JSON-LD", () => {
    expect(metadata.title).toBe("About GetPersonalBrand")
    expect(metadata.alternates?.canonical).toBe("/about")
    const { container } = render(<AboutPage />)
    const script = container.querySelector('script[type="application/ld+json"]')
    const data = JSON.parse(script?.textContent ?? "{}")
    expect(data["@type"]).toBe("AboutPage")
    expect(data.about["@type"]).toBe("Organization")
    expect(data).toEqual(aboutJsonLd())
    expect(data.url).toMatch(/\/about$/)
  })
})
