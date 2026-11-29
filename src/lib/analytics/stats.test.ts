import { describe, expect, it, vi } from "vitest"
import { parseRange, statsWindow } from "./stats"

vi.mock("../prisma", () => ({ prisma: {} }))

describe("stats ranges", () => {
  it("accepts only 7, 30 and 90 days, defaulting to 30", () => {
    expect(parseRange(null)).toBe(30)
    expect(parseRange("7")).toBe(7)
    expect(parseRange("90")).toBe(90)
    expect(parseRange("365")).toBeNull()
    expect(parseRange("abc")).toBeNull()
  })

  it("covers whole UTC days including today", () => {
    const { start, end } = statsWindow(7, new Date("2026-11-29T15:00:00Z"))
    expect(start.toISOString()).toBe("2026-11-23T00:00:00.000Z")
    expect(end.toISOString()).toBe("2026-11-30T00:00:00.000Z")
  })
})
