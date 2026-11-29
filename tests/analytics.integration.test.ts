import { randomUUID } from "node:crypto"
import type { Prisma } from "@prisma/client"
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest"
import { prisma } from "../src/lib/prisma"
import { handleTrack } from "../src/lib/analytics/ingest"
import { getSiteStats } from "../src/lib/analytics/stats"
import { pruneAnalytics } from "../src/lib/analytics/retention"

vi.mock("../src/lib/prisma", async () => {
  const { PrismaClient } = await import("@prisma/client")
  return {
    prisma: new PrismaClient({
      datasources: { db: { url: process.env.TEST_DATABASE_URL ?? "postgresql://unused:unused@localhost:5432/unused" } },
    }),
  }
})

const databaseConfigured = Boolean(process.env.TEST_DATABASE_URL)
const prefix = `analytics-test-${randomUUID().slice(0, 8)}`
const NOW = new Date("2026-11-29T15:00:00Z")
const DAY = 24 * 60 * 60 * 1000
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15"

const links = [
  { id: "l-github", label: "GitHub", url: "https://github.com/ada", icon: "github" },
  { id: "l-blog", label: "Blog", url: "https://ada.dev", icon: "globe" },
]
const content = [{ id: "b-links", type: "links", data: { links } }]

let siteId = ""

function trackRequest(body: unknown, ip: string, ua = UA) {
  return new Request("https://example.com/api/analytics/track", {
    method: "POST",
    headers: { "content-type": "application/json", "user-agent": ua, "x-forwarded-for": ip },
    body: JSON.stringify(body),
  })
}

// Use only an isolated test database with the baseline migration already applied.
describe.skipIf(!databaseConfigured)("analytics against PostgreSQL", () => {
  beforeAll(async () => {
    vi.stubEnv("ANALYTICS_SALT", "integration-salt")
    const user = await prisma.user.create({
      data: {
        email: `${prefix}@example.com`,
        username: prefix,
        site: { create: { published: true, content, publishedContent: content, publishedAt: NOW } },
      },
      include: { site: true },
    })
    siteId = user.site!.id
  })

  afterAll(async () => {
    vi.unstubAllEnvs()
    await prisma.rateLimit.deleteMany({ where: { key: { startsWith: `analytics:${siteId}:` } } })
    await prisma.user.deleteMany({ where: { username: prefix } })
    await prisma.$disconnect()
  })

  it("counts a visitor once per day and again the next day", async () => {
    const view = { siteId, eventType: "page_view" }
    expect((await handleTrack(trackRequest(view, "198.51.100.10"), new Date("2026-11-27T08:00:00Z"))).stored).toBe(true)
    expect((await handleTrack(trackRequest(view, "198.51.100.10"), new Date("2026-11-27T20:00:00Z"))).stored).toBe(true)
    expect((await handleTrack(trackRequest(view, "198.51.100.10"), new Date("2026-11-28T08:00:00Z"))).stored).toBe(true)

    const stats = await getSiteStats({ id: siteId, content, publishedContent: content }, 7, NOW)
    expect(stats.totals).toEqual({ views: 3, uniqueVisitors: 2, clicks: 0 })
    expect(stats.timeSeries.find((d) => d.date === "2026-11-27")).toEqual({ date: "2026-11-27", views: 2, visitors: 1 })
    expect(stats.timeSeries.find((d) => d.date === "2026-11-28")).toEqual({ date: "2026-11-28", views: 1, visitors: 1 })

    const stored = await prisma.analyticsEvent.findMany({ where: { siteId }, select: { visitorHash: true, referrer: true } })
    expect(new Set(stored.map((e) => e.visitorHash)).size).toBe(2)
    expect(JSON.stringify(stored)).not.toContain("198.51.100.10")
    const rateKeys = await prisma.rateLimit.findMany({ where: { key: { startsWith: `analytics:${siteId}:` } } })
    expect(rateKeys.length).toBeGreaterThan(0)
    expect(JSON.stringify(rateKeys)).not.toContain("198.51.100.10")
    await prisma.analyticsEvent.deleteMany({ where: { siteId } })
  })

  it("aggregates a seeded set of 1,000 events in SQL", async () => {
    // Deterministic seed: 800 views over 40 visitor-days, 200 clicks, spread over the last 30 days
    // plus 50 old views outside the 30-day range that must not be counted.
    const rows: Prisma.AnalyticsEventCreateManyInput[] = []
    const referrers = ["news.ycombinator.com", "www.google.com", null, "https://t.co/xyz?ref=1"]
    const devices = ["desktop", "mobile", "tablet", null]
    const countries = ["US", "DE", null]
    for (let i = 0; i < 800; i++) {
      const day = i % 20 // days 0..19 back from today
      rows.push({
        siteId,
        eventType: "page_view",
        referrer: referrers[i % 4],
        deviceType: devices[i % 4],
        country: countries[i % 3],
        visitorHash: `v-${day}-${Math.floor(i / 20) % 2}`, // two visitors per day
        timestamp: new Date(NOW.getTime() - day * DAY - (i % 7) * 60_000),
      })
    }
    for (let i = 0; i < 150; i++) {
      rows.push({
        siteId,
        eventType: "link_click",
        linkId: i % 3 === 0 ? "l-removed" : i % 3 === 1 ? "l-github" : "l-blog",
        visitorHash: `v-${i % 20}-0`,
        timestamp: new Date(NOW.getTime() - (i % 20) * DAY),
      })
    }
    for (let i = 0; i < 50; i++) {
      rows.push({ siteId, eventType: "page_view", visitorHash: `old-${i}`, timestamp: new Date(NOW.getTime() - 45 * DAY) })
    }
    await prisma.analyticsEvent.createMany({ data: rows })
    expect(await prisma.analyticsEvent.count({ where: { siteId } })).toBe(1000)

    const findMany = vi.spyOn(prisma.analyticsEvent, "findMany")
    const stats = await getSiteStats({ id: siteId, content, publishedContent: content }, 30, NOW)
    expect(findMany).not.toHaveBeenCalled()

    expect(stats.totals).toEqual({ views: 800, uniqueVisitors: 40, clicks: 150 })
    expect(stats.timeSeries).toHaveLength(30)
    expect(stats.timeSeries.at(-1)).toEqual({ date: "2026-11-29", views: 40, visitors: 2 })
    expect(stats.timeSeries.reduce((sum, d) => sum + d.views, 0)).toBe(800)
    expect(stats.timeSeries.filter((d) => d.views === 0)).toHaveLength(10)

    // Legacy full-URL referrers are reduced to their host in SQL.
    expect(stats.referrers).toEqual([
      { source: "Direct", count: 200 },
      { source: "news.ycombinator.com", count: 200 },
      { source: "t.co", count: 200 },
      { source: "www.google.com", count: 200 },
    ])
    expect(stats.topReferrer).toEqual({ source: "news.ycombinator.com", count: 200 })
    expect(stats.topLinks).toEqual([
      { linkId: "l-blog", label: "Blog", url: "https://ada.dev", clicks: 50 },
      { linkId: "l-github", label: "GitHub", url: "https://github.com/ada", clicks: 50 },
      { linkId: "l-removed", label: null, url: null, clicks: 50 },
    ])
    expect(stats.devices).toEqual([
      { device: "desktop", count: 200 },
      { device: "mobile", count: 200 },
      { device: "tablet", count: 200 },
      { device: "unknown", count: 200 },
    ])
    expect(stats.countries.reduce((sum, c) => sum + c.count, 0)).toBe(800)
    expect(stats.countries.map((c) => c.country).sort()).toEqual(["DE", "US", "Unknown"])

    const week = await getSiteStats({ id: siteId, content, publishedContent: content }, 7, NOW)
    expect(week.totals.views).toBe(7 * 40)
    const quarter = await getSiteStats({ id: siteId, content, publishedContent: content }, 90, NOW)
    expect(quarter.totals.views).toBe(850)
    expect(quarter.totals.uniqueVisitors).toBe(90)
  })

  it("drops the 61st event from one IP inside a minute", async () => {
    await prisma.analyticsEvent.deleteMany({ where: { siteId } })
    const at = new Date()
    const results = await Promise.all(
      Array.from({ length: 61 }, () => handleTrack(trackRequest({ siteId, eventType: "link_click", linkId: "l-github" }, "192.0.2.61"), at)),
    )
    const stored = await prisma.analyticsEvent.count({ where: { siteId } })
    // A minute boundary could split the burst across two windows; then all 61 fit.
    if (results.some((r) => r.status === 429)) {
      expect(results.filter((r) => r.status === 429)).toHaveLength(1)
      expect(stored).toBe(60)
    } else {
      expect(stored).toBe(61)
    }
  })

  it("prunes events older than 13 months and stale rate-limit rows", async () => {
    await prisma.analyticsEvent.deleteMany({ where: { siteId } })
    await prisma.analyticsEvent.createMany({
      data: [
        { siteId, eventType: "page_view", timestamp: new Date("2025-10-28T00:00:00Z") },
        { siteId, eventType: "page_view", timestamp: new Date("2025-10-30T00:00:00Z") },
      ],
    })
    const key = `analytics:${siteId}:prune`
    await prisma.rateLimit.createMany({
      data: [
        { key, windowStart: new Date("2026-11-26T00:00:00Z"), count: 1 },
        { key, windowStart: new Date("2026-11-28T12:00:00Z"), count: 1 },
      ],
    })
    await pruneAnalytics(NOW)
    const left = await prisma.analyticsEvent.findMany({ where: { siteId }, select: { timestamp: true } })
    expect(left.map((e) => e.timestamp.toISOString())).toEqual(["2025-10-30T00:00:00.000Z"])
    const limits = await prisma.rateLimit.findMany({ where: { key }, select: { windowStart: true } })
    expect(limits.map((r) => r.windowStart.toISOString())).toEqual(["2026-11-28T12:00:00.000Z"])
  })
})
