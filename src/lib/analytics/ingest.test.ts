import { beforeEach, describe, expect, it, vi } from "vitest"

const { prismaMock, rateLimitMock } = vi.hoisted(() => ({
  prismaMock: {
    site: { findUnique: vi.fn() },
    rateLimit: { aggregate: vi.fn() },
    analyticsEvent: { create: vi.fn() },
  },
  rateLimitMock: vi.fn(),
}))

vi.mock("../prisma", () => ({ prisma: prismaMock }))
vi.mock("../rate-limit", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../rate-limit")>()),
  rateLimit: rateLimitMock,
}))

import {
  contentLinks,
  countryFromHeaders,
  deviceType,
  handleTrackEvent,
  isBot,
  referrerHost,
  TRACK_IP_SITE_LIMIT,
  rateLimitKey,
  visitorHash,
} from "./ingest"

const BROWSER_UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15"

const publishedSite = {
  id: "site-1",
  published: true,
  suspendedAt: null,
  user: { disabledAt: null },
  publishedContent: [
    { id: "b1", type: "links", data: { links: [{ id: "link-1", label: "GitHub", url: "https://github.com/a", icon: "github" }] } },
  ],
}

function request(body: unknown, headers: Record<string, string> = {}) {
  return new Request("http://localhost/api/analytics/track", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "user-agent": BROWSER_UA,
      "x-forwarded-for": "203.0.113.7",
      ...headers,
    },
    body: typeof body === "string" ? body : JSON.stringify(body),
  })
}

beforeEach(() => {
  prismaMock.rateLimit.aggregate.mockReset().mockResolvedValue({ _sum: { count: 1 } })
  prismaMock.site.findUnique.mockReset().mockResolvedValue(publishedSite)
  prismaMock.analyticsEvent.create.mockReset().mockResolvedValue({})
  rateLimitMock.mockReset().mockResolvedValue({ ok: true, remaining: 59 })
})

describe("handleTrackEvent", () => {
  it("stores a page view with country, referrer host, device and a visitor hash but no IP", async () => {
    const now = new Date("2026-11-29T10:00:00Z")
    const result = await handleTrackEvent(
      request({ siteId: "site-1", eventType: "page_view", referrer: "https://www.google.com/search?q=secret" }, { "x-vercel-ip-country": "de" }),
      now,
    )
    expect(result.status).toBe(202)
    const data = prismaMock.analyticsEvent.create.mock.calls[0][0].data
    expect(data).toMatchObject({
      siteId: "site-1",
      eventType: "page_view",
      linkId: null,
      referrer: "google.com",
      country: "DE",
      deviceType: "desktop",
      timestamp: now,
    })
    expect(data.visitorHash).toMatch(/^[0-9a-f]{64}$/)
    expect(JSON.stringify(data)).not.toContain("203.0.113.7")
    expect(rateLimitMock).toHaveBeenCalledWith({
      key: expect.stringMatching(/^analytics:site-1:[0-9a-f]{64}$/),
      limit: TRACK_IP_SITE_LIMIT,
      windowSeconds: 1,
      now,
    })
  })

  it("never puts the client IP in a rate-limit key", async () => {
    for (const ip of ["203.0.113.7", "198.51.100.23", "2001:db8::1"]) {
      await handleTrackEvent(request({ siteId: "site-1", eventType: "page_view" }, { "x-forwarded-for": ip }))
    }
    const keys = rateLimitMock.mock.calls.map(([arg]) => arg.key as string)
    expect(keys).toHaveLength(3)
    expect(new Set(keys).size).toBe(3)
    for (const key of keys) {
      expect(key).not.toContain("203.0.113.7")
      expect(key).not.toContain("198.51.100.23")
      expect(key).not.toContain("2001:db8::1")
    }
  })

  it("accepts a link_click for a published link", async () => {
    const result = await handleTrackEvent(request({ siteId: "site-1", eventType: "link_click", linkId: "link-1", referrer: null }))
    expect(result.status).toBe(202)
    expect(prismaMock.analyticsEvent.create.mock.calls[0][0].data.linkId).toBe("link-1")
  })

  it.each([
    ["an unknown event type", { siteId: "site-1", eventType: "purchase" }, 400],
    ["a missing siteId", { eventType: "page_view" }, 400],
    ["a link_click without linkId", { siteId: "site-1", eventType: "link_click" }, 400],
    ["a non-object body", [1, 2], 400],
  ])("rejects %s and stores nothing", async (_label, body, status) => {
    const result = await handleTrackEvent(request(body))
    expect(result.status).toBe(status)
    expect(prismaMock.analyticsEvent.create).not.toHaveBeenCalled()
  })

  it("rejects malformed JSON and oversized bodies", async () => {
    expect((await handleTrackEvent(request("{nope"))).status).toBe(400)
    expect((await handleTrackEvent(request({ siteId: "site-1", eventType: "page_view", referrer: "x".repeat(5000) }))).status).toBe(413)
    expect(prismaMock.analyticsEvent.create).not.toHaveBeenCalled()
  })

  it.each([
    ["an unknown site", null],
    ["an unpublished site", { ...publishedSite, published: false }],
    ["a suspended site", { ...publishedSite, suspendedAt: new Date() }],
    ["a disabled owner", { ...publishedSite, user: { disabledAt: new Date() } }],
  ])("rejects events for %s", async (_label, site) => {
    prismaMock.site.findUnique.mockResolvedValue(site)
    const result = await handleTrackEvent(request({ siteId: "site-1", eventType: "page_view" }))
    expect(result.status).toBe(404)
    expect(prismaMock.analyticsEvent.create).not.toHaveBeenCalled()
    expect(rateLimitMock).not.toHaveBeenCalled()
  })

  it("rejects a link_click for a link id not in the published content", async () => {
    const result = await handleTrackEvent(request({ siteId: "site-1", eventType: "link_click", linkId: "draft-only" }))
    expect(result.status).toBe(404)
    expect(prismaMock.analyticsEvent.create).not.toHaveBeenCalled()
  })

  it("drops events over the per-IP, per-site rate limit", async () => {
    rateLimitMock.mockResolvedValue({ ok: false, remaining: 0 })
    const result = await handleTrackEvent(request({ siteId: "site-1", eventType: "page_view" }))
    expect(result.status).toBe(429)
    expect(prismaMock.analyticsEvent.create).not.toHaveBeenCalled()
  })

  it.each([
    "Googlebot/2.1 (+http://www.google.com/bot.html)",
    "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)",
    "facebookexternalhit/1.1",
    "curl/8.4.0",
    "python-requests/2.31",
    "Mozilla/5.0 HeadlessChrome/120.0",
    "",
  ])("silently drops bot user agent %j", async (ua) => {
    const result = await handleTrackEvent(request({ siteId: "site-1", eventType: "page_view" }, { "user-agent": ua }))
    expect(result.status).toBe(202)
    expect(prismaMock.site.findUnique).not.toHaveBeenCalled()
    expect(prismaMock.analyticsEvent.create).not.toHaveBeenCalled()
  })
})

describe("visitorHash", () => {
  const base = { ip: "203.0.113.7", userAgent: BROWSER_UA, siteId: "site-1", salt: "salt" }

  it("is stable for one visitor within a UTC day and changes the next day", () => {
    const morning = visitorHash({ ...base, now: new Date("2026-11-29T00:00:01Z") })
    const night = visitorHash({ ...base, now: new Date("2026-11-29T23:59:59Z") })
    const tomorrow = visitorHash({ ...base, now: new Date("2026-11-30T00:00:01Z") })
    expect(morning).toBe(night)
    expect(tomorrow).not.toBe(morning)
  })

  it("differs by site, IP, user agent and salt", () => {
    const now = new Date("2026-11-29T12:00:00Z")
    const h = visitorHash({ ...base, now })
    expect(visitorHash({ ...base, now, siteId: "site-2" })).not.toBe(h)
    expect(visitorHash({ ...base, now, ip: "203.0.113.8" })).not.toBe(h)
    expect(visitorHash({ ...base, now, userAgent: "other" })).not.toBe(h)
    expect(visitorHash({ ...base, now, salt: "pepper" })).not.toBe(h)
  })
})

describe("rateLimitKey", () => {
  it("is stable per IP and site, depends on the salt, and hides the IP", () => {
    const base = { ip: "203.0.113.7", siteId: "site-1", salt: "s" }
    expect(rateLimitKey(base)).toBe(rateLimitKey({ ...base }))
    expect(rateLimitKey(base)).not.toBe(rateLimitKey({ ...base, ip: "203.0.113.8" }))
    expect(rateLimitKey(base)).not.toBe(rateLimitKey({ ...base, siteId: "site-2" }))
    expect(rateLimitKey(base)).not.toBe(rateLimitKey({ ...base, salt: "t" }))
    expect(rateLimitKey(base)).not.toContain("203.0.113.7")
  })
})

describe("helpers", () => {
  it("keeps only http(s) referrer hosts", () => {
    expect(referrerHost("https://www.Example.com/a/b?c=d#e")).toBe("example.com")
    expect(referrerHost("http://t.co/x")).toBe("t.co")
    expect(referrerHost("javascript:alert(1)")).toBeNull()
    expect(referrerHost("not a url")).toBeNull()
    expect(referrerHost(null)).toBeNull()
  })

  it("reads only a two-letter Vercel country code", () => {
    expect(countryFromHeaders(new Headers({ "x-vercel-ip-country": "US" }))).toBe("US")
    expect(countryFromHeaders(new Headers({ "x-vercel-ip-country": "XX" }))).toBeNull()
    expect(countryFromHeaders(new Headers({ "x-vercel-ip-country": "USA" }))).toBeNull()
    expect(countryFromHeaders(new Headers({ "accept-language": "en-US" }))).toBeNull()
  })

  it("classifies devices and bots", () => {
    expect(deviceType("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Mobile/15E148")).toBe("mobile")
    expect(deviceType("Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)")).toBe("tablet")
    expect(deviceType("Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 Safari/537.36")).toBe("tablet")
    expect(deviceType(BROWSER_UA)).toBe("desktop")
    expect(isBot(BROWSER_UA)).toBe(false)
  })

  it("collects link ids from links blocks in either content shape", () => {
    const blocks = publishedSite.publishedContent
    expect([...contentLinks(blocks).keys()]).toEqual(["link-1"])
    expect(contentLinks({ blocks }).get("link-1")).toEqual({ label: "GitHub", url: "https://github.com/a" })
    expect(contentLinks(null).size).toBe(0)
    expect(contentLinks([{ type: "about", data: { links: [{ id: "x" }] } }]).size).toBe(0)
  })
})
