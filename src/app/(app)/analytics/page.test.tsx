// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest"
import { cleanup, render, screen } from "@testing-library/react"
import AnalyticsPage from "./page"
import type { SiteStats } from "@/lib/analytics/stats"

const stats: SiteStats = {
  days: 30,
  totals: { views: 3, uniqueVisitors: 2, clicks: 5 },
  timeSeries: [{ date: "2026-12-23", views: 3, uniqueVisitors: 2, clicks: 5 }],
  referrers: [{ source: "Direct", count: 3 }],
  topLinks: [],
  devices: [{ device: "desktop", count: 3 }],
  countries: [{ country: "US", count: 3 }],
}

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe("analytics country availability", () => {
  it("hides the Countries table and explains that the host cannot supply it", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ({
      status: 200,
      ok: true,
      json: async () => stats,
    })))

    render(<AnalyticsPage />)

    expect(await screen.findByText("Country data isn't available on this host.")).toBeTruthy()
    expect(screen.queryByRole("heading", { name: "Countries" })).toBeNull()
    expect(screen.queryByText("United States")).toBeNull()
    expect(screen.getByRole("heading", { name: "Top referrers" })).toBeTruthy()
    expect(screen.getByRole("heading", { name: "Devices" })).toBeTruthy()
  })
})
