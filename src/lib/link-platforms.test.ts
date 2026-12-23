import { describe, expect, it } from "vitest"
import { safeHref } from "./safe-url"
import { applyLinkUrl, detectLinkPlatform, LINK_ICON_OPTIONS, linkUrlError } from "./link-platforms"

const PASTES = [
  { input: "linkedin.com/in/jane", url: "https://linkedin.com/in/jane", icon: "linkedin", label: "LinkedIn" },
  { input: "www.linkedin.com/in/jane", url: "https://www.linkedin.com/in/jane", icon: "linkedin", label: "LinkedIn" },
  { input: "https://www.tiktok.com/@jane", url: "https://www.tiktok.com/@jane", icon: "tiktok", label: "TikTok" },
  { input: "tiktok.com/@jane", url: "https://tiktok.com/@jane", icon: "tiktok", label: "TikTok" },
  { input: "www.tiktok.com/@jane", url: "https://www.tiktok.com/@jane", icon: "tiktok", label: "TikTok" },
  { input: "x.com/jane", url: "https://x.com/jane", icon: "twitter", label: "X" },
  { input: "https://twitter.com/jane", url: "https://twitter.com/jane", icon: "twitter", label: "X" },
  { input: "www.x.com/@jane", url: "https://www.x.com/@jane", icon: "twitter", label: "X" },
  { input: "threads.net/@jane", url: "https://threads.net/@jane", icon: "threads", label: "Threads" },
  { input: "https://www.threads.net/@jane", url: "https://www.threads.net/@jane", icon: "threads", label: "Threads" },
  { input: "bsky.app/profile/jane.bsky.social", url: "https://bsky.app/profile/jane.bsky.social", icon: "bluesky", label: "Bluesky" },
  { input: "https://bsky.app/profile/jane", url: "https://bsky.app/profile/jane", icon: "bluesky", label: "Bluesky" },
  { input: "instagram.com/@jane", url: "https://instagram.com/@jane", icon: "instagram", label: "Instagram" },
  { input: "www.instagram.com/jane", url: "https://www.instagram.com/jane", icon: "instagram", label: "Instagram" },
  { input: "youtube.com/@jane", url: "https://youtube.com/@jane", icon: "youtube", label: "YouTube" },
  { input: "https://github.com/jane", url: "https://github.com/jane", icon: "github", label: "GitHub" },
  { input: "open.spotify.com/user/jane", url: "https://open.spotify.com/user/jane", icon: "spotify", label: "Spotify" },
  { input: "janedoe.substack.com", url: "https://janedoe.substack.com/", icon: "substack", label: "Substack" },
  { input: "jane@example.com", url: "mailto:jane@example.com", icon: "email", label: "Email" },
  { input: "https://example.com/jane", url: "https://example.com/jane", icon: "website", label: "Website" },
]

function legacySafeHref(input: string): string | null {
  try {
    const url = new URL(input.trim())
    return ["http:", "https:", "mailto:"].includes(url.protocol) ? url.href : null
  } catch {
    return null
  }
}

describe("link pastes", () => {
  it("normalizes and detects all 20 real-world pastes, including 14 rejected by the old parser", () => {
    expect(PASTES).toHaveLength(20)
    expect(PASTES.filter(({ input }) => legacySafeHref(input) === null)).toHaveLength(14)

    for (const paste of PASTES) {
      expect(safeHref(paste.input), paste.input).toBe(paste.url)
      expect(detectLinkPlatform(paste.input), paste.input).toEqual({ icon: paste.icon, label: paste.label })
      const link = applyLinkUrl({ label: "New Link", url: "", icon: "default" }, paste.input)
      expect(link, paste.input).toMatchObject({ icon: paste.icon, label: paste.label })
    }
  })

  it("preserves custom labels and a manual icon override", () => {
    const link = { label: "My profile", url: "linkedin.com/in/jane", icon: "website" }
    expect(applyLinkUrl(link, "github.com/jane", true)).toEqual({
      label: "My profile", url: "github.com/jane", icon: "website",
    })
    expect(applyLinkUrl({ label: "Twitter", url: "", icon: "twitter" }, "tiktok.com/@jane")).toMatchObject({
      label: "TikTok", icon: "tiktok",
    })
  })

  it("offers the new platforms and labels the legacy twitter value as X", () => {
    expect(LINK_ICON_OPTIONS).toEqual(expect.arrayContaining([
      { value: "twitter", label: "X" },
      { value: "tiktok", label: "TikTok" },
      { value: "threads", label: "Threads" },
      { value: "bluesky", label: "Bluesky" },
      { value: "spotify", label: "Spotify" },
      { value: "substack", label: "Substack" },
    ]))
    expect(LINK_ICON_OPTIONS).not.toContainEqual({ value: "twitter", label: "Twitter" })
  })

  it("returns field-level validation errors only for nonempty invalid input", () => {
    expect(linkUrlError("")).toBeNull()
    expect(linkUrlError("jane@example.com")).toBeNull()
    expect(linkUrlError("not a URL")).toBe("Enter a valid website or email address.")
  })
})
