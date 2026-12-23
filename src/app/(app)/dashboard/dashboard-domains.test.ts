import { describe, expect, it } from "vitest"
import { dashboardDomainSummary } from "@/lib/domain-serving"

describe("dashboard custom domain tile", () => {
  it("uses the real domain count instead of a hard-coded zero", () => {
    const now = new Date("2026-12-23T12:00:00Z")
    const recent = new Date("2026-12-23T11:58:00Z")
    const summary = dashboardDomainSummary([
      { status: "verified", lastError: null, servingAt: recent, servingError: null, servingCheckedAt: recent },
      { status: "pending_verification", lastError: null, servingAt: null, servingError: null, servingCheckedAt: null },
    ], recent, now)
    expect(summary.count).toBe(2)
    expect(summary.serving).toBe(1)
    expect(summary.label).not.toBe("0")
  })
})
