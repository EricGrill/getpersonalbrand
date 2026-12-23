import { afterAll, beforeEach, describe, expect, it, vi } from "vitest"
import { prisma } from "../src/lib/prisma"
import { handleMarketingTrackEvent } from "../src/lib/analytics/marketing-ingest"
import { getMarketingStats } from "../src/lib/analytics/marketing-stats"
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
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/17.0 Safari/605.1.15"
const NOW = new Date("2026-12-22T12:00:00Z")
const DAY = 24 * 60 * 60 * 1000

function track(body: Record<string, unknown>, ip = "198.51.100.1", now = NOW, userAgent = UA, userId: string | null = null) {
  const req = new Request("http://localhost/api/analytics/marketing", {
    method: "POST",
    headers: { "content-type": "application/json", "user-agent": userAgent, "x-forwarded-for": ip, "x-vercel-ip-country": "NL" },
    body: JSON.stringify(body),
  })
  return handleMarketingTrackEvent(req, now, userId)
}

describe.skipIf(!databaseConfigured)("marketing analytics against PostgreSQL", () => {
  beforeEach(async () => {
    await prisma.marketingAnalyticsEvent.deleteMany()
    await prisma.rateLimit.deleteMany({ where: { key: { startsWith: "analytics:marketing:" } } })
  })

  afterAll(async () => {
    await prisma.marketingAnalyticsEvent.deleteMany()
    await prisma.rateLimit.deleteMany({ where: { key: { startsWith: "analytics:marketing:" } } })
    await prisma.$disconnect()
  })

  it("rejects private paths and unknown events without storing them", async () => {
    const results = await Promise.all([
      track({ path: "/dashboard", eventType: "page_view" }),
      track({ path: "/", eventType: "link_click" }),
    ])
    expect(results.map((result) => result.status)).toEqual([400, 400])
    expect(await prisma.marketingAnalyticsEvent.count()).toBe(0)
  })

  it("accepts but does not store bot traffic", async () => {
    const result = await track({ path: "/", eventType: "page_view" }, "198.51.100.2", NOW, "Mozilla/5.0 HeadlessChrome/131.0.0.0")
    expect(result.status).toBe(202)
    expect(await prisma.marketingAnalyticsEvent.count()).toBe(0)
  })

  it("records cookieless page views and conversions and aggregates them in SQL", async () => {
    const tomorrow = new Date(NOW.getTime() + DAY)
    expect((await track({ path: "/", eventType: "page_view", referrer: "https://www.Example.com/private?q=synthetic" })).status).toBe(202)
    expect((await track({ path: "/", eventType: "page_view" }, "198.51.100.1", new Date(NOW.getTime() + 60 * 60 * 1000))).status).toBe(202)
    expect((await track({ path: "/privacy", eventType: "page_view" }, "198.51.100.1", tomorrow)).status).toBe(202)
    expect((await track({ path: "/", eventType: "builder_start" })).status).toBe(202)
    expect((await track({ path: "/register", eventType: "signup" }, "198.51.100.3")).status).toBe(202)

    const stats = await getMarketingStats(7, tomorrow)
    expect(stats.totals).toEqual({ views: 3, uniqueVisitors: 2, builderStarts: 1, signups: 1 })
    expect(stats.pages).toEqual([{ path: "/", views: 2 }, { path: "/privacy", views: 1 }])
    expect(stats.referrers).toEqual(expect.arrayContaining([{ source: "example.com", views: 1 }, { source: "Direct", views: 2 }]))
    expect(stats.resumeLink).toEqual({ ownersSeen: 0, ownersClicked: 0, clickThroughRate: 0 })
    expect(stats.timeSeries.at(-1)).toMatchObject({ date: "2026-12-23", views: 1, uniqueVisitors: 1 })

    const stored = await prisma.marketingAnalyticsEvent.findMany()
    expect(stored).toHaveLength(5)
    expect(stored.every((event) => event.visitorHash && event.deviceType === "desktop" && event.country === "NL")).toBe(true)
    expect(JSON.stringify(stored)).not.toMatch(/198[.]51[.]100|private|synthetic|www[.]example/)
  })

  it("counts one owner across several days and repeat clicks", async () => {
    const owner = await prisma.user.create({
      data: { id: "marketing-resume-owner", email: "resume-owner@example.test", username: "marketing-resume-owner" },
    })
    const tomorrow = new Date(NOW.getTime() + DAY)

    try {
      expect((await track({ path: "/dashboard", eventType: "resume_link_impression" }, "198.51.100.1", NOW, UA, owner.id)).status).toBe(202)
      expect((await track({ path: "/dashboard", eventType: "resume_link_impression" }, "198.51.100.2", tomorrow, UA, owner.id)).status).toBe(202)
      expect((await track({ path: "/dashboard", eventType: "resume_link_click" }, "198.51.100.1", NOW, UA, owner.id)).status).toBe(202)
      expect((await track({ path: "/dashboard", eventType: "resume_link_click" }, "198.51.100.2", tomorrow, UA, owner.id)).status).toBe(202)
      expect((await track({ path: "/dashboard", eventType: "resume_link_impression" }, "198.51.100.3", tomorrow)).status).toBe(202)

      const stats = await getMarketingStats(30, tomorrow)

      expect(stats.resumeLink).toEqual({ ownersSeen: 1, ownersClicked: 1, clickThroughRate: 1 })
      expect(stats.totals.views).toBe(0)
      const stored = await prisma.marketingAnalyticsEvent.findMany({ orderBy: { timestamp: "asc" } })
      expect(stored.map((event) => event.userId)).toEqual([owner.id, owner.id, owner.id, owner.id, null])
      expect(stored.every((event) => event.visitorHash === null)).toBe(true)
    } finally {
      await prisma.user.delete({ where: { id: owner.id } })
    }
  })

  it("excludes click-only owners from the fake-door click-through rate", async () => {
    const seenOwner = await prisma.user.create({
      data: { id: "marketing-resume-seen", email: "resume-seen@example.test", username: "marketing-resume-seen" },
    })
    const clickOnlyOwner = await prisma.user.create({
      data: { id: "marketing-resume-click-only", email: "resume-click-only@example.test", username: "marketing-resume-click-only" },
    })

    try {
      expect((await track({ path: "/dashboard", eventType: "resume_link_impression" }, "198.51.100.1", NOW, UA, seenOwner.id)).status).toBe(202)
      expect((await track({ path: "/dashboard", eventType: "resume_link_click" }, "198.51.100.2", NOW, UA, clickOnlyOwner.id)).status).toBe(202)

      const stats = await getMarketingStats(30, NOW)

      expect(stats.resumeLink).toEqual({ ownersSeen: 1, ownersClicked: 0, clickThroughRate: 0 })
    } finally {
      await prisma.user.deleteMany({ where: { id: { in: [seenOwner.id, clickOnlyOwner.id] } } })
    }
  })

  it("prunes marketing events beyond the analytics retention window", async () => {
    await prisma.marketingAnalyticsEvent.createMany({
      data: [
        { path: "/", eventType: "page_view", timestamp: new Date("2025-10-28T00:00:00Z") },
        { path: "/", eventType: "page_view", timestamp: new Date("2025-10-30T00:00:00Z") },
      ],
    })
    await pruneAnalytics(new Date("2026-11-29T12:00:00Z"))
    expect(await prisma.marketingAnalyticsEvent.count({ where: { timestamp: new Date("2025-10-28T00:00:00Z") } })).toBe(0)
    expect(await prisma.marketingAnalyticsEvent.count({ where: { timestamp: new Date("2025-10-30T00:00:00Z") } })).toBe(1)
  })
})
