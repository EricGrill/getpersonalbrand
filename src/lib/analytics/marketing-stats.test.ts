import { beforeEach, describe, expect, it, vi } from "vitest"
import { getMarketingStats } from "./marketing-stats"

const queryRaw = vi.hoisted(() => vi.fn())
vi.mock("../prisma", () => ({ prisma: { $queryRaw: queryRaw } }))

function mockStatsRows(impressions: bigint, clicks: bigint) {
  queryRaw
    .mockResolvedValueOnce([{
      views: BigInt(0),
      visitors: BigInt(0),
      builderStarts: BigInt(0),
      signups: BigInt(0),
      resumeLinkImpressions: impressions,
      resumeLinkClicks: clicks,
    }])
    .mockResolvedValueOnce([])
    .mockResolvedValueOnce([])
    .mockResolvedValueOnce([])
}

describe("getMarketingStats", () => {
  beforeEach(() => queryRaw.mockReset())

  it("reports the résumé-link fake-door click-through rate", async () => {
    mockStatsRows(BigInt(20), BigInt(3))

    const stats = await getMarketingStats(30, new Date("2026-12-23T12:00:00Z"))

    expect(stats.resumeLink).toEqual({ impressions: 20, clicks: 3, clickThroughRate: 0.15 })
    expect(queryRaw).toHaveBeenCalledTimes(4)
  })

  it("returns a zero rate before the fake door receives impressions", async () => {
    mockStatsRows(BigInt(0), BigInt(0))

    const stats = await getMarketingStats(30, new Date("2026-12-23T12:00:00Z"))

    expect(stats.resumeLink).toEqual({ impressions: 0, clicks: 0, clickThroughRate: 0 })
  })
})
