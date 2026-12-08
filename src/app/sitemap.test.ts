import { describe, expect, it, vi } from "vitest"

vi.mock("next/cache", () => ({
  unstable_cache: <T>(callback: T) => callback,
}))
vi.mock("@/lib/prisma", () => ({
  prisma: { site: { findMany: vi.fn().mockResolvedValue([]) } },
}))

import sitemap from "./sitemap"

describe("marketing sitemap", () => {
  it("includes the personal website analytics article", async () => {
    const entries = await sitemap()

    expect(entries).toContainEqual({
      url: "https://getpersonalbrand.com/blog/personal-website-analytics",
      changeFrequency: "weekly",
      priority: 0.7,
    })
  })
})
