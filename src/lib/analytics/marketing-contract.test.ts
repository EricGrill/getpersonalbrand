import { expect, it, vi } from "vitest"
import { isMarketingPath } from "./marketing-contract"

vi.mock("next/cache", () => ({ unstable_cache: () => async () => [] }))
vi.mock("@/lib/prisma", () => ({ prisma: {} }))

it("tracks every marketing page listed in the sitemap", async () => {
  const { default: sitemap } = await import("@/app/sitemap")
  const paths = (await sitemap()).map((entry) => new URL(entry.url).pathname)
  expect(paths).toContain("/")
  expect(paths.filter((path) => !isMarketingPath(path))).toEqual([])
})
