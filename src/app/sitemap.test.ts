import { describe, expect, it, vi } from "vitest"

vi.mock("next/cache", () => ({
  unstable_cache: <T>(callback: T) => callback,
}))
vi.mock("@/lib/prisma", () => ({
  prisma: { site: { findMany: vi.fn().mockResolvedValue([]) } },
}))

import sitemap from "./sitemap"

describe("marketing sitemap", () => {
  it("includes the name search visibility article", async () => {
    const entries = await sitemap()

    expect(entries).toContainEqual({
      url: "https://getpersonalbrand.com/blog/how-to-show-up-on-google-when-someone-searches-your-name",
      changeFrequency: "weekly",
      priority: 0.7,
    })
  })
})
