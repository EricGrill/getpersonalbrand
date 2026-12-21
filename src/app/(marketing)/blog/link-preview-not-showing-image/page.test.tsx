// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import LinkPreviewGuidePage, { metadata } from "./page"

afterEach(cleanup)

describe("link preview troubleshooting guide", () => {
  it("covers the five causes and app-specific refresh paths", () => {
    render(<LinkPreviewGuidePage />)

    expect(screen.getByRole("heading", { level: 1 }).textContent).toContain("iMessage, LinkedIn, Slack and WhatsApp")
    for (const cause of [
      "1. The page has no og:image tag",
      "2. The image is too small, cropped, or the wrong shape",
      "3. The app cannot crawl the page or image",
      "4. The app saved an old or incomplete preview",
      "5. A phone or app setting is suppressing previews",
    ]) {
      expect(screen.getByRole("heading", { name: cause })).toBeTruthy()
    }

    const table = screen.getByRole("table", { name: "How to refresh a link preview by app" })
    for (const app of ["iMessage", "LinkedIn", "Slack", "WhatsApp", "Facebook"]) {
      expect(within(table).getByRole("rowheader", { name: app })).toBeTruthy()
    }
    expect(within(table).getByRole("link", { name: "LinkedIn Post Inspector" })).toHaveProperty(
      "href",
      "https://www.linkedin.com/post-inspector/",
    )
    expect(within(table).getByRole("link", { name: "Meta's Sharing Debugger" })).toHaveProperty(
      "href",
      "https://developers.facebook.com/tools/debug/",
    )
    expect(screen.getByRole("link", { name: "visit GetPersonalBrand" }).getAttribute("href")).toBe("/")
  })

  it("publishes search and social metadata for the article", () => {
    expect(metadata.title).toBe("Your link preview has no image: how to fix it on iMessage, LinkedIn, Slack and WhatsApp")
    expect(metadata.description).toContain("Link preview not showing an image")
    expect(metadata.alternates).toEqual({ canonical: "/blog/link-preview-not-showing-image" })
    expect(metadata.openGraph).toMatchObject({
      type: "article",
      siteName: "GetPersonalBrand",
      url: "/blog/link-preview-not-showing-image",
      images: [
        {
          url: "/share-card.png",
          width: 1200,
          height: 630,
          alt: "GetPersonalBrand. One site. All of you.",
        },
      ],
    })
    expect(metadata.twitter).toMatchObject({ card: "summary_large_image" })
  })
})
