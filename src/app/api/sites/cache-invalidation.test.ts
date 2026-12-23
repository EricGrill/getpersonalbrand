import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { revalidateTag } from "next/cache"
import { getServerSession } from "next-auth"
import { rateLimit } from "@/lib/rate-limit"
import { createBlock, DEFAULT_THEME } from "@/types/blocks"

const prismaMock = vi.hoisted(() => ({
  site: {
    findUnique: vi.fn(),
    findFirst: vi.fn(),
    update: vi.fn(),
    upsert: vi.fn(),
  },
  domain: { findFirst: vi.fn(), findMany: vi.fn() },
  user: { findUnique: vi.fn() },
}))

vi.mock("@/lib/prisma", () => ({ prisma: prismaMock }))
vi.mock("next-auth", () => ({ getServerSession: vi.fn() }))
vi.mock("@/lib/auth", () => ({ authOptions: {} }))
vi.mock("@/lib/rate-limit", () => ({ rateLimit: vi.fn() }))
vi.mock("next/cache", () => ({
  revalidateTag: vi.fn(),
  unstable_cache: <T extends (...args: never[]) => unknown>(callback: T) => callback,
}))

import {
  revalidatePublicSite,
  publicSiteUsernameCacheTag,
  publicSiteDomainCacheTag,
  PUBLIC_SITEMAP_CACHE_TAG,
} from "@/lib/public-site"
import { POST as publish } from "./publish/route"
import { POST as onboard } from "../onboarding/complete/route"

const heroBlock = createBlock("hero")
const payload = () => ({ blocks: [heroBlock], theme: DEFAULT_THEME })
const request = (body: unknown) => new Request("http://localhost/api/sites", { method: "POST", body: JSON.stringify(body) })

function siteRecord(overrides: Record<string, unknown> = {}) {
  return {
    id: "site-1",
    content: [heroBlock],
    theme: DEFAULT_THEME,
    published: true,
    publishedContent: [heroBlock],
    publishedTheme: DEFAULT_THEME,
    publishedAt: new Date("2026-11-27T12:00:00Z"),
    suspendedAt: null,
    createdAt: new Date("2026-11-01T12:00:00Z"),
    user: { username: "ada", name: "Ada", disabledAt: null },
    ...overrides,
  }
}

function domainRecord(overrides: Record<string, unknown> = {}) {
  return {
    domain: "ada.example.com",
    status: "verified",
    verifiedAt: new Date("2026-11-20T12:00:00Z"),
    site: siteRecord(),
    ...overrides,
  }
}

beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(getServerSession).mockResolvedValue({ user: { id: "owner", username: "ada" }, expires: "2099-01-01" })
  vi.mocked(rateLimit).mockResolvedValue({ ok: true, remaining: 10 })
  prismaMock.site.findUnique.mockResolvedValue(siteRecord())
  prismaMock.site.findFirst.mockResolvedValue(siteRecord())
  prismaMock.user.findUnique.mockResolvedValue({ id: "owner" } as never)
  prismaMock.domain.findFirst.mockResolvedValue(domainRecord())
  prismaMock.domain.findMany.mockResolvedValue([{ domain: "ada.example.com" }])
  prismaMock.site.upsert.mockResolvedValue(siteRecord())
})

afterEach(() => {
  vi.useRealTimers()
})

describe("cache invalidation on publish", () => {
  it("revalidatePublicSite calls revalidateTag for username, domains, and sitemap", () => {
    revalidatePublicSite("ada", ["ada.example.com", "ada-custom.com"])

    expect(revalidateTag).toHaveBeenCalledWith(publicSiteUsernameCacheTag("ada"), "max")
    expect(revalidateTag).toHaveBeenCalledWith(publicSiteDomainCacheTag("ada.example.com"), "max")
    expect(revalidateTag).toHaveBeenCalledWith(publicSiteDomainCacheTag("ada-custom.com"), "max")
    expect(revalidateTag).toHaveBeenCalledWith(PUBLIC_SITEMAP_CACHE_TAG, "max")
  })

  it("publish route calls revalidateTag with username and verified domains", async () => {
    prismaMock.site.findUnique.mockResolvedValue(siteRecord({ id: "site-1" }))
    prismaMock.domain.findMany.mockResolvedValue([
      { domain: "ada.example.com" },
      { domain: "ada-custom.com" },
    ])

    const response = await publish(request({ published: true }))
    expect(response.status).toBe(200)

    expect(revalidateTag).toHaveBeenCalledWith(publicSiteUsernameCacheTag("ada"), "max")
    expect(revalidateTag).toHaveBeenCalledWith(publicSiteDomainCacheTag("ada.example.com"), "max")
    expect(revalidateTag).toHaveBeenCalledWith(publicSiteDomainCacheTag("ada-custom.com"), "max")
    expect(revalidateTag).toHaveBeenCalledWith(PUBLIC_SITEMAP_CACHE_TAG, "max")
  })

  it("unpublish route calls revalidatePublicSite to clear cached published site", async () => {
    prismaMock.site.findUnique.mockResolvedValue(siteRecord({ id: "site-1" }))
    prismaMock.domain.findMany.mockResolvedValue([{ domain: "ada.example.com" }])

    const response = await publish(request({ published: false }))
    expect(response.status).toBe(200)

    expect(vi.mocked(revalidateTag)).toHaveBeenCalledWith(publicSiteUsernameCacheTag("ada"), "max")
    expect(vi.mocked(revalidateTag)).toHaveBeenCalledWith(publicSiteDomainCacheTag("ada.example.com"), "max")
  })

  it("onboarding route calls revalidatePublicSite for newly published site", async () => {
    const body = payload()
    prismaMock.site.upsert.mockResolvedValue(siteRecord({ id: "new-site" }))
    prismaMock.domain.findMany.mockResolvedValue([])

    const response = await onboard(request(body))
    expect(response.status).toBe(200)

    expect(vi.mocked(revalidateTag)).toHaveBeenCalledWith(publicSiteUsernameCacheTag("ada"), "max")
  })

  it("publish returns live: true when cached reader returns updated publishedAt", async () => {
    vi.useFakeTimers()
    const now = new Date("2026-12-23T12:00:00.000Z")
    vi.setSystemTime(now)
    
    prismaMock.site.findUnique.mockResolvedValue(siteRecord({ id: "site-1" }))
    prismaMock.site.findFirst.mockResolvedValue(siteRecord({ publishedAt: now }))
    prismaMock.domain.findMany.mockResolvedValue([])

    const response = await publish(request({ published: true }))
    expect(response.status).toBe(200)
    const result = await response.json()
    expect(result.live).toBe(true)
    
    vi.useRealTimers()
  })

  it("unpublish returns live: true when cached reader returns null (site gone)", async () => {
    prismaMock.site.findUnique.mockResolvedValue(siteRecord({ id: "site-1" }))
    prismaMock.site.findFirst.mockResolvedValue(siteRecord({ published: false }))
    prismaMock.domain.findMany.mockResolvedValue([])

    const response = await publish(request({ published: false }))
    expect(response.status).toBe(200)
    const result = await response.json()
    expect(result.live).toBe(true)
  })
})

describe("cache invalidation with multiple domains", () => {
  it("invalidates all verified custom domains when site is updated", async () => {
    prismaMock.site.findUnique.mockResolvedValue(siteRecord({ id: "site-1" }))
    prismaMock.domain.findMany.mockResolvedValue([
      { domain: "ada.example.com" },
      { domain: "ada-blog.example.com" },
    ])

    const response = await publish(request({ published: true }))
    expect(response.status).toBe(200)

    expect(vi.mocked(revalidateTag)).toHaveBeenCalledWith(publicSiteDomainCacheTag("ada.example.com"), "max")
    expect(vi.mocked(revalidateTag)).toHaveBeenCalledWith(publicSiteDomainCacheTag("ada-blog.example.com"), "max")
  })
})
