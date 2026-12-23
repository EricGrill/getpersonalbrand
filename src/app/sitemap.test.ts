import { describe, expect, it, vi } from "vitest"
import { blogPosts } from "@/lib/blog"
import { appUrl, siteUrl } from "@/lib/site-url"

vi.mock("next/cache", () => ({ unstable_cache: <T>(callback: T) => callback }))
vi.mock("@/lib/prisma", () => ({
  prisma: { site: { findMany: vi.fn().mockResolvedValue([
    { publishedAt: new Date("2026-12-01"), updatedAt: new Date("2026-12-02"), user: { username: "demo" } },
  ]) } },
}))

import sitemap from "./sitemap"

describe("marketing sitemap", () => {
  it("includes the blog index and every registered post without duplicate URLs", async () => {
    const entries = await sitemap()
    expect(entries).toContainEqual(expect.objectContaining({ url: appUrl("/blog") }))
    for (const post of blogPosts) {
      expect(entries).toContainEqual({
        url: appUrl(`/blog/${post.slug}`),
        lastModified: new Date(`${post.date}T00:00:00Z`),
        changeFrequency: "monthly",
        priority: 0.7,
      })
    }
    expect(new Set(entries.map((entry) => entry.url)).size).toBe(entries.length)
    expect(entries).toContainEqual(expect.objectContaining({ url: siteUrl("demo") }))
  })
})
