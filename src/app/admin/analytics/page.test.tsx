import { renderToStaticMarkup } from "react-dom/server"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { requireAdmin } from "@/lib/admin"
import { getMarketingStats } from "@/lib/analytics/marketing-stats"
import MarketingAnalyticsPage from "./page"

vi.mock("@/lib/admin", () => ({ requireAdmin: vi.fn() }))
vi.mock("@/lib/analytics/marketing-stats", () => ({ getMarketingStats: vi.fn() }))

const statsMock = vi.mocked(getMarketingStats)

describe("MarketingAnalyticsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(requireAdmin).mockResolvedValue({ id: "admin", email: "admin@example.test" })
    statsMock.mockResolvedValue({
      days: 30,
      totals: { views: 0, uniqueVisitors: 0, builderStarts: 0, signups: 0 },
      timeSeries: [],
      pages: [],
      referrers: [],
      resumeLink: { ownersSeen: 10, ownersClicked: 3, clickThroughRate: 0.3 },
    })
  })

  it("shows distinct owners who saw and clicked the fake door and their rate", async () => {
    const html = renderToStaticMarkup(await MarketingAnalyticsPage({ searchParams: Promise.resolve({}) }))

    expect(html).toContain("Owners who saw it")
    expect(html).toContain("Owners who clicked")
    expect(html).toContain("Owner click-through rate")
    expect(html).toContain("30.0%")
    expect(html).toContain("read the result on day 30 after launch")
    expect(statsMock).toHaveBeenCalledWith(30)
  })
})
