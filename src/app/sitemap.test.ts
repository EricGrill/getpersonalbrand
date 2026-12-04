import { describe, expect, it, vi } from "vitest"

vi.mock("next/cache", () => ({
  unstable_cache: <T>(callback: T) => callback,
}))
vi.mock("@/lib/prisma", () => ({
  prisma: { site: { findMany: vi.fn().mockResolvedValue([]) } },
}))

import sitemap from "./sitemap"

describe("marketing sitemap", () => {
  it("includes the Linktree alternatives article", async () => {
    const entries = await sitemap()

    expect(entries).toContainEqual({
      url: "https://getpersonalbrand.com/blog/linktree-alternatives-with-portfolio",
      changeFrequency: "weekly",
      priority: 0.7,
    })
  })
})
