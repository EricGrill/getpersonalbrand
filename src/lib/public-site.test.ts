import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { revalidateTag } from "next/cache"
import type { Block, SiteTheme } from "@/types/blocks"

const prismaMock = vi.hoisted(() => ({
  site: { findFirst: vi.fn() },
  domain: { findFirst: vi.fn() },
}))

vi.mock("@/lib/prisma", () => ({ prisma: prismaMock }))
vi.mock("next/cache", () => ({
  revalidateTag: vi.fn(),
  unstable_cache: <T extends (...args: never[]) => unknown>(callback: T) => callback,
}))

import {
  getPublicSiteByDomain,
  getPublicSiteByUsername,
  getPublicSiteMetadata,
  PUBLIC_SITEMAP_CACHE_TAG,
  publicSiteDomainCacheTag,
  publicSiteUsernameCacheTag,
  revalidatePublicSite,
  type PublicSiteData,
} from "./public-site"

const publishedBlocks: Block[] = [
  {
    id: "hero-published",
    type: "hero",
    data: {
      name: "Ada Lovelace",
      headline: "Computing pioneer",
      bio: "Mathematician and writer.",
      imageUrl: null,
    },
  },
]

const draftBlocks: Block[] = [
  {
    id: "hero-draft",
    type: "hero",
    data: {
      name: "Private draft name",
      headline: "Unpublished changes",
      bio: "This draft must not leak.",
      imageUrl: null,
    },
  },
]

const publishedTheme: SiteTheme = {
  primaryColor: "#123456",
  font: "georgia",
  template: "classic",
}

function siteRecord(overrides: Record<string, unknown> = {}) {
  return {
    id: "site-1",
    content: draftBlocks,
    theme: { primaryColor: "#ffffff", font: "inter", template: "modern" },
    published: true,
    publishedContent: publishedBlocks,
    publishedTheme,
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
})

afterEach(() => {
  vi.useRealTimers()
})

describe("getPublicSiteByUsername", () => {
  it("returns only the published snapshot and its public site identity", async () => {
    prismaMock.site.findFirst.mockResolvedValue(siteRecord())

    await expect(getPublicSiteByUsername("ada")).resolves.toEqual({
      id: "site-1",
      username: "ada",
      name: "Ada",
      content: publishedBlocks,
      theme: publishedTheme,
      createdAt: "2026-11-01T12:00:00.000Z",
      publishedAt: "2026-11-27T12:00:00.000Z",
    })
    expect(prismaMock.site.findFirst).toHaveBeenCalledWith({
      where: { user: { is: { username: "ada" } } },
      select: expect.objectContaining({ publishedContent: true, publishedTheme: true }),
    })
  })

  it("does not change when only draft content changes", async () => {
    prismaMock.site.findFirst
      .mockResolvedValueOnce(siteRecord())
      .mockResolvedValueOnce(siteRecord({ content: [{ ...draftBlocks[0], id: "new-draft" }] }))

    const beforeDraftEdit = await getPublicSiteByUsername("ada")
    const afterDraftEdit = await getPublicSiteByUsername("ada")

    expect(afterDraftEdit).toEqual(beforeDraftEdit)
    expect(afterDraftEdit?.content).toEqual(publishedBlocks)
  })

  it("uses draft fields only as the legacy fallback for an already published site", async () => {
    prismaMock.site.findFirst.mockResolvedValue(
      siteRecord({ publishedContent: null, publishedTheme: null }),
    )

    const site = await getPublicSiteByUsername("ada")
    expect(site?.content).toEqual(draftBlocks)
    expect(site?.theme).toEqual({ primaryColor: "#ffffff", font: "inter", template: "modern" })
  })

  it.each([
    ["unpublished", { published: false }],
    ["suspended", { suspendedAt: new Date("2026-11-28T10:00:00Z") }],
    ["owned by a disabled user", { user: { username: "ada", name: "Ada", disabledAt: new Date() } }],
  ])("returns null for an %s site", async (_label, overrides) => {
    prismaMock.site.findFirst.mockResolvedValue(siteRecord(overrides))
    await expect(getPublicSiteByUsername("ada")).resolves.toBeNull()
  })

  it("returns null when the username has no site", async () => {
    prismaMock.site.findFirst.mockResolvedValue(null)
    await expect(getPublicSiteByUsername("missing")).resolves.toBeNull()
  })
})

describe("getPublicSiteByDomain", () => {
  it("returns a published site for a verified domain", async () => {
    prismaMock.domain.findFirst.mockResolvedValue(domainRecord())

    const site = await getPublicSiteByDomain("ADA.EXAMPLE.COM.")
    expect(site?.id).toBe("site-1")
    expect(site?.domain).toBe("ada.example.com")
    expect(site?.content).toEqual(publishedBlocks)
    expect(prismaMock.domain.findFirst).toHaveBeenCalledWith({
      where: { domain: "ada.example.com" },
      select: expect.objectContaining({ status: true, verifiedAt: true }),
    })
  })

  it.each([
    ["pending", { status: "pending_verification" }],
    ["without a verification timestamp", { verifiedAt: null }],
  ])("returns null for a domain that is %s", async (_label, overrides) => {
    prismaMock.domain.findFirst.mockResolvedValue(domainRecord(overrides))
    await expect(getPublicSiteByDomain("ada.example.com")).resolves.toBeNull()
  })

  it("returns null for a suspended site on a verified domain", async () => {
    prismaMock.domain.findFirst.mockResolvedValue(
      domainRecord({ site: siteRecord({ suspendedAt: new Date() }) }),
    )
    await expect(getPublicSiteByDomain("ada.example.com")).resolves.toBeNull()
  })
})

describe("public metadata and cache invalidation", () => {
  const publicSite: PublicSiteData = {
    id: "site-1",
    username: "ada",
    name: "Ada",
    content: publishedBlocks,
    theme: publishedTheme,
    createdAt: "2026-11-01T12:00:00.000Z",
    publishedAt: "2026-11-27T12:00:00.000Z",
    domain: "ada.example.com",
  }

  it("builds canonical, hero, Open Graph, and Twitter metadata", () => {
    const metadata = getPublicSiteMetadata(publicSite, "https://ada.example.com")

    expect(metadata.title).toBe("Ada Lovelace | Computing pioneer")
    expect(metadata.description).toBe("Mathematician and writer.")
    expect(metadata.alternates?.canonical).toBe("https://ada.example.com")
    expect(metadata.robots).toEqual({ index: true, follow: true })
    expect(metadata.openGraph).toMatchObject({
      title: "Ada Lovelace | Computing pioneer",
      url: "https://ada.example.com",
      type: "profile",
      images: [
        {
          url: "https://ada.example.com/opengraph-image",
          width: 1200,
          height: 630,
          alt: "Ada Lovelace on GetPersonalBrand",
        },
      ],
    })
    expect(metadata.twitter).toMatchObject({
      card: "summary_large_image",
      images: ["https://ada.example.com/opengraph-image"],
    })
  })

  it("serves exact custom search text and keeps blank values on Hero defaults", () => {
    const customTheme = {
      ...publishedTheme,
      search: { title: "Ada Lovelace, product designer in Austin", description: "Custom search description.", showInSearch: true },
    }
    const metadata = getPublicSiteMetadata({ ...publicSite, theme: customTheme }, "https://ada.example.com")

    expect(metadata.title).toBe("Ada Lovelace, product designer in Austin")
    expect(metadata.description).toBe("Custom search description.")
    expect(metadata.openGraph).toMatchObject({ title: "Ada Lovelace, product designer in Austin", description: "Custom search description." })
    expect(metadata.twitter).toMatchObject({ title: "Ada Lovelace, product designer in Austin", description: "Custom search description." })

    const defaults = getPublicSiteMetadata({
      ...publicSite,
      theme: { ...publishedTheme, search: { title: "", description: "", showInSearch: true } },
    }, "https://ada.example.com")
    expect(defaults.title).toBe("Ada Lovelace | Computing pioneer")
    expect(defaults.description).toBe("Mathematician and writer.")
  })

  it("uses noindex,nofollow whenever search visibility is switched off", () => {
    const metadata = getPublicSiteMetadata({
      ...publicSite,
      theme: { ...publishedTheme, search: { title: "", description: "", showInSearch: false } },
    }, "https://ada.example.com")

    expect(metadata.robots).toEqual({ index: false, follow: false })
  })

  it("marks sites younger than 24 hours noindex", () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date("2026-11-28T12:00:00Z"))

    expect(
      getPublicSiteMetadata(
        { ...publicSite, createdAt: "2026-11-27T12:00:01.000Z" },
        "https://ada.example.com",
      ).robots,
    ).toEqual({ index: false, follow: false })
    expect(
      getPublicSiteMetadata(
        { ...publicSite, createdAt: "2026-11-27T12:00:00.000Z" },
        "https://ada.example.com",
      ).robots,
    ).toEqual({ index: true, follow: true })
  })

  it("invalidates username, custom domain, and sitemap cache tags", () => {
    revalidatePublicSite("ada", ["ADA.EXAMPLE.COM."])

    expect(revalidateTag).toHaveBeenCalledWith(publicSiteUsernameCacheTag("ada"), "max")
    expect(revalidateTag).toHaveBeenCalledWith(publicSiteDomainCacheTag("ada.example.com"), "max")
    expect(revalidateTag).toHaveBeenCalledWith(PUBLIC_SITEMAP_CACHE_TAG, "max")
  })
})
