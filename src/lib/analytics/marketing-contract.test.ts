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

it("accepts only dedicated résumé-link events on the private dashboard", () => {
  expect(marketingTrackRequestSchema.safeParse({
    path: "/dashboard",
    eventType: "resume_link_impression",
  }).success).toBe(true)
  expect(marketingTrackRequestSchema.safeParse({
    path: "/dashboard",
    eventType: "resume_link_click",
  }).success).toBe(true)
  expect(marketingTrackRequestSchema.safeParse({
    path: "/dashboard",
    eventType: "page_view",
  }).success).toBe(false)
  expect(marketingTrackRequestSchema.safeParse({
    path: "/",
    eventType: "resume_link_click",
  }).success).toBe(false)
})
