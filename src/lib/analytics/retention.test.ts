import { describe, expect, it, vi } from "vitest"
import { analyticsCutoff, cronAuthorized } from "./retention"

vi.mock("../prisma", () => ({ prisma: {} }))

describe("retention", () => {
  it("keeps 13 months of events", () => {
    expect(analyticsCutoff(new Date("2026-11-29T04:17:00Z")).toISOString()).toBe("2025-10-29T04:17:00.000Z")
  })

  it("never rolls the cutoff forward into the next month", () => {
    expect(analyticsCutoff(new Date("2026-03-31T04:17:00Z")).toISOString()).toBe("2025-02-28T04:17:00.000Z")
    expect(analyticsCutoff(new Date("2025-03-31T04:17:00Z")).toISOString()).toBe("2024-02-29T04:17:00.000Z")
  })

  it("requires the exact bearer CRON_SECRET", () => {
    expect(cronAuthorized("Bearer s3cret", "s3cret")).toBe(true)
    expect(cronAuthorized("Bearer wrong!", "s3cret")).toBe(false)
    expect(cronAuthorized("s3cret", "s3cret")).toBe(false)
    expect(cronAuthorized(null, "s3cret")).toBe(false)
    expect(cronAuthorized("Bearer ", undefined)).toBe(false)
  })
})
