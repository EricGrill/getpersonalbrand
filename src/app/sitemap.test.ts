import { describe, expect, it, vi } from "vitest"

const { findMany } = vi.hoisted(() => ({ findMany: vi.fn() }))

vi.mock("next/cache", () => ({
  unstable_cache: <T>(callback: T) => callback,
}))

vi.mock("@/lib/prisma", () => ({
  prisma: { site: { findMany } },
}))

import sitemap from "./sitemap"

describe("sitemap", () => {
  it("includes the blog index and article", async () => {
    findMany.mockResolvedValue([])

    const entries = await sitemap()

    expect(entries).toEqual(expect.arrayContaining([
      expect.objectContaining({
        url: "https://getpersonalbrand.com/blog",
        priority: 0.6,
      }),
      expect.objectContaining({
        url: "https://getpersonalbrand.com/blog/link-in-bio-vs-personal-website",
        priority: 0.8,
      }),
    ]))
  })
})
