import { describe, expect, it, vi } from "vitest"

const prismaMock = vi.hoisted(() => ({
  site: { findMany: vi.fn() },
}))

vi.mock("@/lib/prisma", () => ({ prisma: prismaMock }))
vi.mock("next/cache", () => ({
  unstable_cache: <T extends (...args: never[]) => unknown>(callback: T) => callback,
}))

import sitemap from "./sitemap"

describe("sitemap", () => {
  it("includes the blog index and freelancer website article", async () => {
    prismaMock.site.findMany.mockResolvedValue([])

    const entries = await sitemap()

    expect(entries).toEqual(expect.arrayContaining([
      {
        url: "https://getpersonalbrand.com/blog",
        changeFrequency: "weekly",
        priority: 0.6,
      },
      {
        url: "https://getpersonalbrand.com/blog/freelancer-personal-website",
        changeFrequency: "monthly",
        priority: 0.7,
      },
    ]))
  })
})
