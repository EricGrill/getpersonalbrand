import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("next/cache", () => ({
  unstable_cache: <T>(callback: T) => callback,
}))
vi.mock("@/lib/prisma", () => ({
  prisma: { site: { findMany: vi.fn().mockResolvedValue([]) } },
}))

import sitemap from "./sitemap"

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_APP_DOMAIN", "getpersonalbrand.com")
})
afterEach(() => vi.unstubAllEnvs())

describe("marketing sitemap", () => {
  it("includes the college student personal website article", async () => {
    const entries = await sitemap()

    expect(entries).toContainEqual({
      url: "https://getpersonalbrand.com/blog/personal-website-for-college-students",
      changeFrequency: "weekly",
      priority: 0.7,
    })
  })
})
