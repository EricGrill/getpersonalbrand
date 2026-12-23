import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { getMarketingStats } from "@/lib/analytics/marketing-stats"
import { resolveHost } from "@/lib/host-routing"
import { GET } from "./route"

vi.mock("@/lib/analytics/marketing-stats", () => ({ getMarketingStats: vi.fn() }))

const TOKEN = "stats-token"
const stats = {
  days: 30 as const,
  totals: { views: 4, uniqueVisitors: 1, builderStarts: 1, signups: 0 },
  timeSeries: [],
  pages: [{ path: "/", views: 4 }],
  referrers: [{ source: "Direct", views: 4 }],
}

function get(query = "", authorization: string | null = `Bearer ${TOKEN}`) {
  return GET(new Request(`http://localhost/api/analytics/marketing/stats${query}`, {
    headers: authorization === null ? {} : { authorization },
  }))
}

beforeEach(() => {
  vi.mocked(getMarketingStats).mockReset().mockResolvedValue(stats)
  vi.stubEnv("MARKETING_STATS_TOKEN", TOKEN)
  vi.stubEnv("CRON_SECRET", "cron-secret")
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

describe("GET /api/analytics/marketing/stats", () => {
  it("returns uncached stats for the last 30 days by default", async () => {
    const response = await get()
    expect(response.status).toBe(200)
    expect(response.headers.get("cache-control")).toBe("no-store")
    expect(await response.json()).toEqual(stats)
    expect(getMarketingStats).toHaveBeenCalledWith(30)
  })

  it("uses the requested range and refuses unsupported ones", async () => {
    expect((await get("?days=7")).status).toBe(200)
    expect(getMarketingStats).toHaveBeenCalledWith(7)
    expect((await get("?days=8")).status).toBe(400)
    expect(getMarketingStats).toHaveBeenCalledTimes(1)
  })

  it.each([null, "", TOKEN, "Bearer wrong-token", "Bearer cron-secret"])("refuses authorization %j", async (authorization) => {
    expect((await get("", authorization)).status).toBe(401)
    expect(getMarketingStats).not.toHaveBeenCalled()
  })

  it.each(["", "  "])("is off when the token is %j", async (token) => {
    vi.stubEnv("MARKETING_STATS_TOKEN", token)
    expect((await get("", "Bearer ")).status).toBe(503)
    expect(getMarketingStats).not.toHaveBeenCalled()
  })

  it("hides database errors from the caller", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {})
    vi.mocked(getMarketingStats).mockRejectedValue(new Error("db password leaked"))
    const response = await get()
    expect(response.status).toBe(500)
    expect(await response.text()).not.toContain("password")
  })

  it("is not served on customer sites", () => {
    const path = "/api/analytics/marketing/stats"
    const options = { appDomain: "getpersonalbrand.com" }
    expect(resolveHost("alice.getpersonalbrand.com", path, options)).toEqual({ action: "notFound" })
    expect(resolveHost("alice.example", path, options)).toEqual({ action: "notFound" })
  })
})
