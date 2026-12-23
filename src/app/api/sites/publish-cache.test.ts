import { beforeEach, describe, expect, it, vi } from "vitest"
import { getServerSession } from "next-auth"
import { createBlock, DEFAULT_THEME } from "@/types/blocks"
import { rateLimit } from "@/lib/rate-limit"

const cacheState = vi.hoisted(() => {
  const entries = new Map<string, { value: unknown; tags: string[] }>()
  return {
    entries,
    reset() {
      entries.clear()
    },
    revalidateTag(tag: string) {
      for (const [key, entry] of entries) {
        if (entry.tags.includes(tag)) entries.delete(key)
      }
    },
    unstable_cache<T extends (...args: never[]) => Promise<unknown>>(
      callback: T,
      keyParts: string[],
      options?: { tags?: string[] },
    ) {
      return (async (...args: never[]) => {
        const key = JSON.stringify(keyParts)
        const cached = entries.get(key)
        if (cached) return cached.value
        const value = await callback(...args)
        entries.set(key, { value, tags: options?.tags ?? [] })
        return value
      }) as T
    },
  }
})

const store = vi.hoisted(() => {
  const publishedAt = new Date("2026-12-23T10:00:00.000Z")
  const firstHero = {
    id: "hero",
    type: "hero" as const,
    data: { name: "First publish", headline: "Hello", bio: "Original", imageUrl: null },
  }
  const site = {
    id: "site-1",
    userId: "owner",
    content: [firstHero],
    theme: { primaryColor: "#2563eb", font: "inter", template: "modern" },
    published: true,
    publishedContent: [firstHero],
    publishedTheme: { primaryColor: "#2563eb", font: "inter", template: "modern" },
    publishedAt,
    suspendedAt: null,
    createdAt: new Date("2026-11-01T12:00:00.000Z"),
    user: { username: "alice", name: "Alice", disabledAt: null },
  }
  const domain = {
    domain: "alice.example.com",
    status: "verified",
    verifiedAt: new Date("2026-12-01T00:00:00.000Z"),
    siteId: "site-1",
  }
  return { site, domain, firstHero }
})

vi.mock("next-auth", () => ({ getServerSession: vi.fn() }))
vi.mock("@/lib/auth", () => ({ authOptions: {} }))
vi.mock("@/lib/rate-limit", () => ({ rateLimit: vi.fn() }))
vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
  revalidateTag: (tag: string) => cacheState.revalidateTag(tag),
  unstable_cache: cacheState.unstable_cache,
}))
vi.mock("@/lib/prisma", () => ({
  prisma: {
    site: {
      findUnique: vi.fn(async () => store.site),
      findFirst: vi.fn(async () => store.site),
      update: vi.fn(async ({ data }: { data: Record<string, unknown> }) => {
        Object.assign(store.site, data)
        return store.site
      }),
      upsert: vi.fn(async ({ update }: { update: Record<string, unknown> }) => {
        Object.assign(store.site, update)
        return store.site
      }),
    },
    user: { findUnique: vi.fn(async () => ({ id: "owner" })) },
    domain: {
      findMany: vi.fn(async () => [{ domain: store.domain.domain }]),
      findFirst: vi.fn(async () => ({ ...store.domain, site: store.site })),
    },
  },
}))

import { POST as publish } from "./publish/route"
import { getPublicSiteByDomain, getPublicSiteByUsername } from "@/lib/public-site"

const request = (body: unknown) =>
  new Request("http://localhost/api/sites/publish", { method: "POST", body: JSON.stringify(body) })

function heroNamed(name: string) {
  const block = createBlock("hero")
  if (block.type !== "hero") throw new Error("expected hero block")
  return {
    ...block,
    data: { ...block.data, name, headline: "Hello", bio: "Updated", imageUrl: null },
  }
}

beforeEach(() => {
  cacheState.reset()
  vi.mocked(getServerSession).mockResolvedValue({ user: { id: "owner", username: "alice" }, expires: "2099-01-01" })
  vi.mocked(rateLimit).mockResolvedValue({ ok: true, remaining: 10 })
  store.site.content = [store.firstHero]
  store.site.publishedContent = [store.firstHero]
  store.site.published = true
  store.site.publishedAt = new Date("2026-12-23T10:00:00.000Z")
  store.site.theme = DEFAULT_THEME
  store.site.publishedTheme = DEFAULT_THEME
  vi.stubGlobal("fetch", vi.fn(async () => {
    if (!store.site.published) return new Response("missing", { status: 404 })
    const publishedAt = store.site.publishedAt?.toISOString() ?? ""
    return new Response(`<meta name="gpb-published-at" content="${publishedAt}" />`, { status: 200 })
  }))
})

describe("publish cache invalidation", () => {
  it("returns the newly published content on the first username and custom-domain read", async () => {
    expect((await getPublicSiteByUsername("alice"))?.content).toEqual([store.firstHero])
    expect((await getPublicSiteByDomain("alice.example.com"))?.content).toEqual([store.firstHero])

    const nextHero = heroNamed("Second publish")
    store.site.content = [nextHero]
    store.site.theme = DEFAULT_THEME

    expect((await getPublicSiteByUsername("alice"))?.content).toEqual([store.firstHero])
    expect((await getPublicSiteByDomain("alice.example.com"))?.content).toEqual([store.firstHero])

    const response = await publish(request({ published: true }))
    expect(response.status).toBe(200)
    expect(await response.json()).toMatchObject({ success: true, published: true, live: true })

    expect((await getPublicSiteByUsername("alice"))?.content).toEqual([nextHero])
    expect((await getPublicSiteByDomain("alice.example.com"))?.content).toEqual([nextHero])
  })

  it("hides the username and custom-domain pages on the first read after unpublish", async () => {
    expect(await getPublicSiteByUsername("alice")).not.toBeNull()
    expect(await getPublicSiteByDomain("alice.example.com")).not.toBeNull()

    const response = await publish(request({ published: false }))
    expect(response.status).toBe(200)
    expect(await response.json()).toMatchObject({ success: true, published: false, live: true })

    expect(await getPublicSiteByUsername("alice")).toBeNull()
    expect(await getPublicSiteByDomain("alice.example.com")).toBeNull()
  })
})
