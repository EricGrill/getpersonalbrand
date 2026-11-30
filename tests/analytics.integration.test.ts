import { randomUUID } from "node:crypto"
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"
import { prisma } from "../src/lib/prisma"
import { handleTrackEvent } from "../src/lib/analytics/ingest"
import { pruneAnalytics } from "../src/lib/analytics/retention"
import { getSiteStats } from "../src/lib/analytics/stats"

vi.mock("../src/lib/prisma", async () => {
  const { PrismaClient } = await import("@prisma/client")
  return {
    prisma: new PrismaClient({
      datasources: { db: { url: process.env.TEST_DATABASE_URL ?? "postgresql://unused:unused@localhost:5432/unused" } },
    }),
  }
})

const databaseConfigured = Boolean(process.env.TEST_DATABASE_URL)
const prefix = `analytics-test-${randomUUID()}`
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/17.0 Safari/605.1.15"
const NOW = new Date("2026-11-29T12:00:00Z")
const DAY = 24 * 60 * 60 * 1000

const content = [
  {
    id: "links",
    type: "links",
    data: {
      links: [
        { id: "l-github", label: "GitHub", url: "https://github.com/ada", icon: "github" },
        { id: "l-blog", label: "Blog", url: "https://ada.dev", icon: "website" },
      ],
    },
  },
]

function track(siteId: string, body: Record<string, unknown>, ip = "198.51.100.1", now = NOW) {
  const req = new Request("http://localhost/api/analytics/track", {
    method: "POST",
    headers: { "content-type": "application/json", "user-agent": UA, "x-forwarded-for": ip, "x-vercel-ip-country": "NL" },
    body: JSON.stringify({ siteId, ...body }),
  })
  return handleTrackEvent(req, now)
}

describe.skipIf(!databaseConfigured)("analytics against PostgreSQL", () => {
  let siteId = ""
  let draftSiteId = ""

  beforeAll(async () => {
    const user = await prisma.user.create({
      data: {
        email: `${prefix}@example.com`,
        username: prefix,
        site: { create: { published: true, content, publishedContent: content, publishedAt: NOW } },
      },
      include: { site: true },
    })
    siteId = user.site!.id
    const draftUser = await prisma.user.create({
      data: { email: `${prefix}-draft@example.com`, username: `${prefix}-draft`, site: { create: { content } } },
      include: { site: true },
    })
    draftSiteId = draftUser.site!.id
  })

  beforeEach(async () => {
    await prisma.analyticsEvent.deleteMany({ where: { siteId } })
  })

  afterAll(async () => {
    await prisma.rateLimit.deleteMany({ where: { key: { startsWith: `analytics:${siteId}:` } } })
    await prisma.user.deleteMany({ where: { username: { startsWith: prefix } } })
    await prisma.$disconnect()
  })

  it("rejects unknown sites, unpublished sites, unknown links and unknown event types without storing", async () => {
    const results = await Promise.all([
      track("no-such-site", { eventType: "page_view" }),
      track(draftSiteId, { eventType: "page_view" }),
      track(siteId, { eventType: "link_click", linkId: "not-published" }),
      track(siteId, { eventType: "signup" }),
    ])
    expect(results.map((r) => r.status)).toEqual([404, 404, 404, 400])
    expect(await prisma.analyticsEvent.count({ where: { siteId: { in: [siteId, draftSiteId] } } })).toBe(0)
  })

  it("drops the 61st event from one IP for one site inside a minute", async () => {
    const ip = "198.51.100.61"
    const statuses: number[] = []
    // Pin the rate-limit clock so the 61 events cannot straddle a minute boundary.
    const clock = vi.spyOn(Date, "now").mockReturnValue(NOW.getTime() + 5_000)
    try {
      for (let i = 0; i < 61; i++) statuses.push((await track(siteId, { eventType: "page_view" }, ip)).status)
    } finally {
      clock.mockRestore()
    }
    expect(statuses.slice(0, 60).every((s) => s === 202)).toBe(true)
    expect(statuses[60]).toBe(429)
    expect(await prisma.analyticsEvent.count({ where: { siteId } })).toBe(60)
    // Another IP is unaffected.
    expect((await track(siteId, { eventType: "page_view" }, "198.51.100.62")).status).toBe(202)
    await prisma.analyticsEvent.deleteMany({ where: { siteId } })
  })

  it("does not grant another batch at the UTC minute boundary", async () => {
    const ip = "198.51.100.63"
    const time = (offset: number) => new Date(NOW.getTime() + offset)
    for (let i = 0; i < 60; i++) {
      expect((await track(siteId, { eventType: "page_view" }, ip, time(59_900))).status).toBe(202)
    }
    expect((await track(siteId, { eventType: "page_view" }, ip, time(60_100))).status).toBe(429)
    expect((await track(siteId, { eventType: "page_view" }, ip, time(120_001))).status).toBe(202)
    expect(await prisma.analyticsEvent.count({ where: { siteId } })).toBe(61)
    await prisma.analyticsEvent.deleteMany({ where: { siteId } })
  })

  it("uses UTC boundaries and keeps raw legacy referrers out of aggregates", async () => {
    const insert = (timestamp: string, referrer: string | null) => ({
      siteId, eventType: "page_view", timestamp: new Date(timestamp), referrer,
    })
    await prisma.analyticsEvent.createMany({ data: [
      insert("2026-11-22T23:59:59.999Z", "outside.example"),
      insert("2026-11-23T00:00:00.000Z", "https://www.Example.com/private?q=synthetic#hidden"),
      insert("2026-11-29T23:59:59.999Z", "example.com"),
      insert("2026-11-29T00:00:00.000Z", "https://someone:synthetic@example.com/private"),
      insert("2026-11-30T00:00:00.000Z", "outside.example"),
    ] })
    const stats = await getSiteStats(siteId, 7, NOW)
    expect(stats.totals.views).toBe(3)
    expect(stats.timeSeries[0]).toMatchObject({ date: "2026-11-23", views: 1 })
    expect(stats.timeSeries.at(-1)).toMatchObject({ date: "2026-11-29", views: 2 })
    expect(stats.referrers).toEqual([{ source: "example.com", count: 2 }, { source: "Unknown", count: 1 }])
    expect(JSON.stringify(stats)).not.toMatch(/synthetic|outside[.]example|private|hidden/)
    await prisma.analyticsEvent.deleteMany({ where: { siteId } })
  })

  it("counts one visitor once per day and again the next day", async () => {
    const ip = "198.51.100.9"
    await track(siteId, { eventType: "page_view", referrer: "https://news.ycombinator.com/item?id=1" }, ip, NOW)
    await track(siteId, { eventType: "page_view" }, ip, new Date(NOW.getTime() + 60 * 60 * 1000))
    await track(siteId, { eventType: "link_click", linkId: "l-blog" }, ip, NOW)
    const sameDay = await getSiteStats(siteId, 7, NOW)
    expect(sameDay.totals).toEqual({ views: 2, uniqueVisitors: 1, clicks: 1 })

    const tomorrow = new Date(NOW.getTime() + DAY)
    await track(siteId, { eventType: "page_view" }, ip, tomorrow)
    const twoDays = await getSiteStats(siteId, 7, tomorrow)
    expect(twoDays.totals).toEqual({ views: 3, uniqueVisitors: 2, clicks: 1 })

    const stored = await prisma.analyticsEvent.findFirstOrThrow({ where: { siteId, referrer: { not: null } } })
    expect(stored.referrer).toBe("news.ycombinator.com")
    expect(stored.country).toBe("NL")
    expect(JSON.stringify(stored)).not.toContain(ip)
    await prisma.analyticsEvent.deleteMany({ where: { siteId } })
  })

  it("aggregates 1,000 seeded events in SQL", async () => {
    const referrers = [null, "google.com", "t.co", "linkedin.com"]
    const devices = ["desktop", "mobile", "tablet"]
    const countries = ["US", "DE", null]
    const rows = Array.from({ length: 1000 }, (_, i) => {
      const isClick = i % 5 === 0
      return {
        siteId,
        eventType: isClick ? "link_click" : "page_view",
        linkId: isClick ? (i % 2 === 0 ? "l-github" : "l-removed") : null,
        referrer: referrers[i % 4],
        deviceType: devices[i % 3],
        country: countries[i % 3],
        visitorHash: `v${i % 37}-${i % 45}`, // distinct per (visitor, day) bucket
        // 0..44 days ago, so the 7/30/90 day windows differ.
        timestamp: new Date(NOW.getTime() - (i % 45) * DAY - (i % 7) * 60 * 1000),
      }
    })
    await prisma.analyticsEvent.createMany({ data: rows })
    const findMany = vi.spyOn(prisma.analyticsEvent, "findMany")

    for (const days of [7, 30, 90] as const) {
      const stats = await getSiteStats(siteId, days, NOW)
      const start = Date.UTC(2026, 10, 29) - (days - 1) * DAY
      const inRange = rows.filter((r) => r.timestamp.getTime() >= start)
      const views = inRange.filter((r) => r.eventType === "page_view")
      const clicks = inRange.filter((r) => r.eventType === "link_click")

      expect(stats.totals.views).toBe(views.length)
      expect(stats.totals.clicks).toBe(clicks.length)
      expect(stats.totals.uniqueVisitors).toBe(new Set(views.map((r) => r.visitorHash)).size)
      expect(stats.timeSeries).toHaveLength(days)
      expect(stats.timeSeries.reduce((sum, d) => sum + d.views, 0)).toBe(views.length)
      expect(stats.timeSeries.at(-1)!.date).toBe("2026-11-29")

      const tally = <T,>(items: T[]) => items.reduce((m, k) => m.set(k, (m.get(k) ?? 0) + 1), new Map<T, number>())
      const refTally = tally(views.map((r) => r.referrer ?? "Direct"))
      expect(Object.fromEntries(stats.referrers.map((r) => [r.source, r.count]))).toEqual(Object.fromEntries(refTally))
      expect(Object.fromEntries(stats.devices.map((d) => [d.device, d.count]))).toEqual(Object.fromEntries(tally(views.map((r) => r.deviceType))))
      expect(Object.fromEntries(stats.countries.map((c) => [c.country, c.count]))).toEqual(
        Object.fromEntries(tally(views.map((r) => r.country ?? "Unknown"))),
      )
      const linkTally = tally(clicks.map((r) => r.linkId))
      expect(stats.topLinks).toEqual(
        expect.arrayContaining([
          { linkId: "l-github", label: "GitHub", url: "https://github.com/ada", clicks: linkTally.get("l-github") },
          { linkId: "l-removed", label: "Removed link", url: "", clicks: linkTally.get("l-removed") },
        ]),
      )
    }
    expect(findMany).not.toHaveBeenCalled()
    findMany.mockRestore()
  })

  it("prunes events older than 13 months and stale rate-limit rows", async () => {
    await prisma.analyticsEvent.createMany({
      data: [
        { siteId, eventType: "page_view", timestamp: new Date("2025-10-28T00:00:00Z") },
        { siteId, eventType: "page_view", timestamp: new Date("2025-10-30T00:00:00Z") },
      ],
    })
    await prisma.rateLimit.createMany({
      data: [
        { key: `analytics:${siteId}:old`, windowStart: new Date(NOW.getTime() - 3 * DAY), count: 1 },
        { key: `analytics:${siteId}:live`, windowStart: new Date(NOW.getTime() - 60 * 1000), count: 1 },
      ],
    })
    await pruneAnalytics(NOW)
    expect(await prisma.analyticsEvent.count({ where: { siteId, timestamp: { lt: new Date("2025-10-29T12:00:00Z") } } })).toBe(0)
    expect(await prisma.analyticsEvent.count({ where: { siteId, timestamp: new Date("2025-10-30T00:00:00Z") } })).toBe(1)
    expect(await prisma.rateLimit.count({ where: { key: `analytics:${siteId}:old` } })).toBe(0)
    expect(await prisma.rateLimit.count({ where: { key: `analytics:${siteId}:live` } })).toBe(1)
  })
})
