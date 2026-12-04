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
    await expect(sitemap()).resolves.toHaveLength(4)
    expect(prisma.site.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: {
        published: true,
        publishedContent: { not: Prisma.DbNull },
        suspendedAt: null,
        user: { is: { disabledAt: null } },
      },
    }))
  })
})
