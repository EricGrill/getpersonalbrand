import { beforeEach, describe, expect, it, vi } from "vitest"
import { getMarketingStats } from "./marketing-stats"

const queryRaw = vi.hoisted(() => vi.fn())
vi.mock("../prisma", () => ({ prisma: { $queryRaw: queryRaw } }))

function mockStatsRows(ownersSeen: bigint, ownersClicked: bigint) {
  queryRaw
    .mockResolvedValueOnce([{
      views: BigInt(0),
      visitors: BigInt(0),
      builderStarts: BigInt(0),
      signups: BigInt(0),
      resumeLinkOwnersSeen: ownersSeen,
      resumeLinkOwnersClicked: ownersClicked,
    }])
    .mockResolvedValueOnce([])
    .mockResolvedValueOnce([])
    .mockResolvedValueOnce([])
}

describe("getMarketingStats", () => {
  beforeEach(() => queryRaw.mockReset())

  it("reports the résumé-link fake-door owner click-through rate", async () => {
    mockStatsRows(BigInt(20), BigInt(3))

    const stats = await getMarketingStats(30, new Date("2026-12-23T12:00:00Z"))

    expect(stats.resumeLink).toEqual({ ownersSeen: 20, ownersClicked: 3, clickThroughRate: 0.15 })
    expect(queryRaw).toHaveBeenCalledTimes(4)
  })

  it("returns a zero rate before any owners see the fake door", async () => {
    mockStatsRows(BigInt(0), BigInt(0))

    const stats = await getMarketingStats(30, new Date("2026-12-23T12:00:00Z"))

    expect(stats.resumeLink).toEqual({ ownersSeen: 0, ownersClicked: 0, clickThroughRate: 0 })
  })
})
