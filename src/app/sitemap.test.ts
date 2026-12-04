import { describe, expect, it, vi } from "vitest"

vi.mock("next/cache", () => ({
  unstable_cache: <T>(callback: T) => callback,
}))
vi.mock("@/lib/prisma", () => ({
  prisma: { site: { findMany: vi.fn().mockResolvedValue([]) } },
}))

import sitemap from "./sitemap"

describe("marketing sitemap", () => {
  it("includes the About Me writing guide", async () => {
    const entries = await sitemap()

    expect(entries).toContainEqual({
      url: "https://getpersonalbrand.com/blog/how-to-write-an-about-me-page",
      changeFrequency: "weekly",
      priority: 0.7,
    })
  })
})
