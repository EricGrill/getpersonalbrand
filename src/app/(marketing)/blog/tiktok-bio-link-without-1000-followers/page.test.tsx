// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import TikTokBioLinkGuidePage, { metadata } from "./page"

afterEach(cleanup)

describe("TikTok bio link guide", () => {
  it("states the current eligibility rule and covers each honest fallback", () => {
    const { container } = render(<TikTokBioLinkGuidePage />)

    expect(screen.getByRole("heading", { level: 1 }).textContent).toContain("under 1,000 followers")
    expect(screen.getByRole("heading", { name: "The current rule, and where sources disagree" })).toBeTruthy()

    const eligibility = screen.getByRole("table", { name: "Who can add a clickable TikTok profile link?" })
    expect(within(eligibility).getByRole("rowheader", { name: "General or Personal Account" })).toBeTruthy()
    expect(within(eligibility).getByRole("rowheader", { name: "Verified Business Account" })).toBeTruthy()
    expect(within(eligibility).getByRole("rowheader", { name: "Business Account without verification" })).toBeTruthy()

    for (const heading of [
      "Verified Business Account",
      "Instagram or another social profile",
      "Plain-text address in your bio",
      "About the Instagram hop",
      "Track whether TikTok brings visits and clicks",
    ]) {
      expect(screen.getByRole("heading", { name: heading })).toBeTruthy()
    }

    expect(screen.getAllByText("tiktok.com").length).toBeGreaterThan(0)
    expect(screen.getByRole("link", { name: "Build your free site" }).getAttribute("href")).toBe("/register")
    expect(container.querySelector('script[type="application/ld+json"]')?.textContent).toContain("FAQPage")
  })

  it("includes attributed screenshots and both current and legacy field labels", () => {
    render(<TikTokBioLinkGuidePage />)

    const websiteImage = screen.getByAltText("TikTok Edit profile screen with the Website row highlighted under Business information")
    const verificationImage = screen.getByAltText("TikTok Edit profile prompt saying the website feature requires a registered Business Account")
    expect(websiteImage.getAttribute("src")).toContain("buffer-tiktok-links-field.png")
    expect(verificationImage.getAttribute("src")).toContain("buffer-tiktok-business-verification.png")
    expect(screen.getAllByRole("link", { name: "Buffer" })).toHaveLength(2)
  })

  it("publishes targeted search, social, and canonical metadata", () => {
    expect(metadata.title).toEqual({ absolute: "TikTok Bio Link Without 1,000 Followers: What Works (2026)" })
    expect(metadata.description).toContain("Verified Business Account")
    expect(metadata.keywords).toContain("how to add link to tiktok bio without 1000 followers")
    expect(metadata.alternates).toEqual({ canonical: "/blog/tiktok-bio-link-without-1000-followers" })
    expect(metadata.openGraph).toMatchObject({
      type: "article",
      url: "https://getpersonalbrand.com/blog/tiktok-bio-link-without-1000-followers",
      publishedTime: "2026-12-16T00:00:00.000Z",
    })
    expect(metadata.twitter).toMatchObject({ card: "summary_large_image" })
  })
})
