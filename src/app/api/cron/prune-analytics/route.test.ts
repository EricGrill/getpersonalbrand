import { afterEach, describe, expect, it, vi } from "vitest"
import { prisma } from "@/lib/prisma"
import { eventCutoff, rateLimitCutoff } from "@/lib/analytics/retention"
import { GET } from "./route"

vi.mock("@/lib/prisma", () => ({
  prisma: {
    analyticsEvent: { deleteMany: vi.fn(async () => ({ count: 3 })) },
    rateLimit: { deleteMany: vi.fn(async () => ({ count: 2 })) },
  },
}))

const call = (authorization?: string) =>
  GET(new Request("https://getpersonalbrand.com/api/cron/prune-analytics", {
    headers: authorization ? { authorization } : {},
  }))

afterEach(() => vi.unstubAllEnvs())

describe("GET /api/cron/prune-analytics", () => {
  it("refuses to run without CRON_SECRET configured", async () => {
    vi.stubEnv("CRON_SECRET", "")
    expect((await call("Bearer ")).status).toBe(503)
    expect(prisma.analyticsEvent.deleteMany).not.toHaveBeenCalled()
  })

  it.each([undefined, "Bearer wrong", "secret-1", "Bearer secret-1x"])("rejects authorization %j", async (auth) => {
    vi.stubEnv("CRON_SECRET", "secret-1")
    expect((await call(auth)).status).toBe(401)
    expect(prisma.analyticsEvent.deleteMany).not.toHaveBeenCalled()
  })

  it("prunes with the Vercel Cron bearer token", async () => {
    vi.stubEnv("CRON_SECRET", "secret-1")
    const res = await call("Bearer secret-1")
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ ok: true, deleted: { events: 3, rateLimits: 2 } })
  })
})

describe("retention cutoffs", () => {
  it("keeps 13 months of events and 48 hours of rate-limit windows", () => {
    const now = new Date("2026-11-29T04:17:00Z")
    expect(eventCutoff(now).toISOString()).toBe("2025-10-29T04:17:00.000Z")
    expect(rateLimitCutoff(now).toISOString()).toBe("2026-11-27T04:17:00.000Z")
  })
})
