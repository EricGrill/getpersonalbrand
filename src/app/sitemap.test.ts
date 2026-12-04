import { beforeEach, describe, expect, it, vi } from "vitest"
import { Prisma } from "@prisma/client"
import { prisma } from "@/lib/prisma"
import sitemap from "./sitemap"

vi.mock("next/cache", () => ({ unstable_cache: (callback: unknown) => callback }))
vi.mock("@/lib/prisma", () => ({ prisma: { site: { findMany: vi.fn() } } }))

beforeEach(() => {
  vi.mocked(prisma.site.findMany).mockReset()
  vi.mocked(prisma.site.findMany).mockResolvedValue([])
})

describe("sitemap", () => {
  it("queries only publicly renderable published sites", async () => {
    await expect(sitemap()).resolves.toHaveLength(5)
    expect(prisma.site.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: {
        published: true,
        publishedContent: { not: Prisma.DbNull },
        suspendedAt: null,
        user: { is: { disabledAt: null } },
      },
    }))
  })

  it("includes the About Me writing guide", async () => {
    const entries = await sitemap()

    expect(entries).toContainEqual({
      url: "https://getpersonalbrand.com/blog/how-to-write-an-about-me-page",
      changeFrequency: "weekly",
      priority: 0.7,
    })
  })
})
