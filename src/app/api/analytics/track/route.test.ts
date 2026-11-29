import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { TRACK_LIMIT, visitorHash } from "@/lib/analytics/ingest"
import { POST } from "./route"

// In-memory fixtures only: no database.
const store = vi.hoisted(() => ({
  sites: new Map<string, unknown>(),
  events: [] as Array<Record<string, unknown>>,
  rateLimits: new Map<string, number>(),
}))

vi.mock("@/lib/prisma", () => ({
  prisma: {
    // Emulates the atomic upsert in rate-limit.ts so the real limiter logic runs.
    $queryRaw: vi.fn(async (_sql: TemplateStringsArray, key: string, windowStart: Date) => {
      const id = `${key}@${windowStart.toISOString()}`
      const count = (store.rateLimits.get(id) ?? 0) + 1
      store.rateLimits.set(id, count)
      return [{ count }]
    }),
    site: {
      findUnique: vi.fn(async ({ where }: { where: { id: string } }) => store.sites.get(where.id) ?? null),
    },
    analyticsEvent: {
      create: vi.fn(async ({ data }: { data: Record<string, unknown> }) => {
        store.events.push(data)
        return data
      }),
    },
  },
}))

const BROWSER_UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15"
const IP = "203.0.113.7"

const linksBlock = {
  id: "b-links",
  type: "links",
  data: { links: [{ id: "link-portfolio", label: "Portfolio", url: "https://ada.dev", icon: "globe" }] },
}

function addSite(overrides: Record<string, unknown> = {}) {
  const site = {
    id: "site-1",
    published: true,
    suspendedAt: null,
    content: [],
    publishedContent: [linksBlock],
    user: { disabledAt: null },
    ...overrides,
  }
  store.sites.set(site.id as string, site)
  return site
}

function track(body: unknown, headers: Record<string, string> = {}) {
  return POST(
    new Request("https://ada.getpersonalbrand.com/api/analytics/track", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "user-agent": BROWSER_UA,
        "x-forwarded-for": IP,
        ...headers,
      },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  )
}

beforeEach(() => {
  store.sites.clear()
  store.events.length = 0
  store.rateLimits.clear()
  vi.stubEnv("ANALYTICS_SALT", "test-salt")
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllEnvs()
})

describe("POST /api/analytics/track", () => {
  it("stores a page view with country, device, referrer host and a visitor hash, but no IP", async () => {
    addSite()
    const res = await track(
      { siteId: "site-1", eventType: "page_view", referrer: "https://www.google.com/search?q=ada+lovelace" },
      { "x-vercel-ip-country": "de", "accept-language": "en-US" },
    )
    expect(res.status).toBe(202)
    expect(store.events).toHaveLength(1)
    const event = store.events[0]
    expect(event).toMatchObject({
      siteId: "site-1",
      eventType: "page_view",
      linkId: null,
      referrer: "www.google.com",
      country: "DE",
      deviceType: "desktop",
    })
    expect(event.visitorHash).toMatch(/^[0-9a-f]{64}$/)
    expect(JSON.stringify(event)).not.toContain(IP)
    for (const key of store.rateLimits.keys()) expect(key).not.toContain(IP)
  })

  it("does not guess country from Accept-Language", async () => {
    addSite()
    await track({ siteId: "site-1", eventType: "page_view" }, { "accept-language": "en-US" })
    expect(store.events[0].country).toBeNull()
  })

  it("stores a link_click for a link in the published content", async () => {
    addSite()
    const res = await track({ siteId: "site-1", eventType: "link_click", linkId: "link-portfolio", referrer: null })
    expect(res.status).toBe(202)
    expect(store.events[0]).toMatchObject({ eventType: "link_click", linkId: "link-portfolio" })
  })

  it("checks links against the draft only for legacy sites without a snapshot", async () => {
    addSite({ publishedContent: null, content: [linksBlock] })
    const res = await track({ siteId: "site-1", eventType: "link_click", linkId: "link-portfolio" })
    expect(res.status).toBe(202)
    expect(store.events).toHaveLength(1)
  })

  it.each([
    ["an unknown site", {}, { siteId: "nope", eventType: "page_view" }, 404],
    ["an unpublished site", { published: false }, { siteId: "site-1", eventType: "page_view" }, 404],
    ["a suspended site", { suspendedAt: new Date() }, { siteId: "site-1", eventType: "page_view" }, 404],
    ["a disabled owner", { user: { disabledAt: new Date() } }, { siteId: "site-1", eventType: "page_view" }, 404],
    ["an unknown link id", {}, { siteId: "site-1", eventType: "link_click", linkId: "link-other" }, 404],
    [
      "a link only in the unpublished draft",
      { content: [{ ...linksBlock, data: { links: [{ id: "draft-link", label: "x", url: "x", icon: "x" }] } }] },
      { siteId: "site-1", eventType: "link_click", linkId: "draft-link" },
      404,
    ],
    ["a link_click without linkId", {}, { siteId: "site-1", eventType: "link_click" }, 400],
    ["an unknown event type", {}, { siteId: "site-1", eventType: "purchase" }, 400],
    ["a missing siteId", {}, { eventType: "page_view" }, 400],
    ["a non-string referrer", {}, { siteId: "site-1", eventType: "page_view", referrer: 42 }, 400],
  ])("rejects %s and stores nothing", async (_label, siteOverrides, body, status) => {
    addSite(siteOverrides)
    const res = await track(body)
    expect(res.status).toBe(status)
    expect(store.events).toHaveLength(0)
  })

  it("rejects malformed JSON and oversized bodies", async () => {
    addSite()
    expect((await track("{not json")).status).toBe(400)
    expect((await track({ siteId: "site-1", eventType: "page_view", referrer: "x".repeat(5000) })).status).toBe(413)
    expect(store.events).toHaveLength(0)
  })

  it.each([
    "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
    "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/120.0 Safari/537.36",
    "curl/8.4.0",
    "python-requests/2.31.0",
    "",
  ])("drops bot user agent %j without storing", async (ua) => {
    addSite()
    const res = await track({ siteId: "site-1", eventType: "page_view" }, { "user-agent": ua })
    expect(res.status).toBe(202)
    expect(store.events).toHaveLength(0)
  })

  it(`drops the ${TRACK_LIMIT + 1}st event from one IP for one site inside a minute`, async () => {
    vi.useFakeTimers({ toFake: ["Date"] })
    vi.setSystemTime(new Date("2026-11-29T10:00:05Z"))
    addSite()
    addSite({ id: "site-2" })
    for (let i = 0; i < TRACK_LIMIT; i++) {
      expect((await track({ siteId: "site-1", eventType: "page_view" })).status).toBe(202)
    }
    vi.setSystemTime(new Date("2026-11-29T10:00:55Z"))
    expect((await track({ siteId: "site-1", eventType: "page_view" })).status).toBe(429)
    expect(store.events).toHaveLength(TRACK_LIMIT)

    // Another IP and another site have their own budgets; the next minute starts fresh.
    expect((await track({ siteId: "site-1", eventType: "page_view" }, { "x-forwarded-for": "198.51.100.1" })).status).toBe(202)
    expect((await track({ siteId: "site-2", eventType: "page_view" })).status).toBe(202)
    vi.setSystemTime(new Date("2026-11-29T10:01:00Z"))
    expect((await track({ siteId: "site-1", eventType: "page_view" })).status).toBe(202)
  })

  it("gives the same visitor one hash per site per UTC day", async () => {
    addSite()
    addSite({ id: "site-2" })
    vi.useFakeTimers({ toFake: ["Date"] })
    vi.setSystemTime(new Date("2026-11-29T00:00:01Z"))
    await track({ siteId: "site-1", eventType: "page_view" })
    vi.setSystemTime(new Date("2026-11-29T23:59:59Z"))
    await track({ siteId: "site-1", eventType: "page_view" })
    await track({ siteId: "site-2", eventType: "page_view" })
    vi.setSystemTime(new Date("2026-11-30T00:00:00Z"))
    await track({ siteId: "site-1", eventType: "page_view" })

    const [first, sameDay, otherSite, nextDay] = store.events.map((e) => e.visitorHash)
    expect(sameDay).toBe(first)
    expect(otherSite).not.toBe(first)
    expect(nextDay).not.toBe(first)
    expect(first).toBe(
      visitorHash({ ip: IP, userAgent: BROWSER_UA, siteId: "site-1", date: new Date("2026-11-29T12:00:00Z"), salt: "test-salt" }),
    )
  })
})
