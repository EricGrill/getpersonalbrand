import { expect, it, vi } from "vitest"
import { isMarketingPath, marketingTrackRequestSchema } from "./marketing-contract"

vi.mock("next/cache", () => ({ unstable_cache: () => async () => [] }))
vi.mock("@/lib/prisma", () => ({ prisma: {} }))

it("tracks every marketing page listed in the sitemap", async () => {
  const { default: sitemap } = await import("@/app/sitemap")
  const paths = (await sitemap()).map((entry) => new URL(entry.url).pathname)
  expect(paths).toContain("/")
  expect(paths.filter((path) => !isMarketingPath(path))).toEqual([])
})

it("rejects unregistered blog paths and customer pages", () => {
  for (const path of ["/blog/not-a-post", "/blogger", "/site/demo"]) {
    expect(isMarketingPath(path)).toBe(false)
    expect(marketingTrackRequestSchema.safeParse({ path, eventType: "page_view" }).success).toBe(false)
  }
})
