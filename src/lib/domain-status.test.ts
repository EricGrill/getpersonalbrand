import { describe, expect, it } from "vitest"
import {
  dashboardDomainSummary,
  domainNextStep,
  domainStatusLine,
  formatAge,
  isDomainServing,
  SERVING_MAX_AGE_MS,
} from "./domain-status"

const now = new Date("2026-12-23T12:00:00Z")
const recent = new Date("2026-12-23T11:58:00Z")
const stale = new Date(now.getTime() - SERVING_MAX_AGE_MS - 1000)
const sync = { lastSyncAt: recent, lastRouteWriteAt: recent }

const serving = {
  status: "verified",
  servingAt: recent,
  servingCheckedAt: recent,
  servingError: null,
}

describe("domain status", () => {
  it("formats ages in plain language", () => {
    expect(formatAge(recent, now)).toBe("2 min ago")
    expect(formatAge(null, now)).toBe("never")
  })

  it("is green only when DNS, route sync and a fresh HTTPS probe all succeed", () => {
    expect(isDomainServing(serving, sync, now)).toBe(true)
    expect(domainStatusLine(serving, sync, now)).toBe("DNS ✓ · Route ✓ · HTTPS ✓ (checked 2 min ago)")
    expect(domainNextStep(serving, sync, now)).toBeNull()
  })

  it("is not green when the HTTPS check is stale or the certificate failed", () => {
    expect(isDomainServing({ ...serving, servingCheckedAt: stale, servingAt: stale }, sync, now)).toBe(false)
    expect(domainNextStep({ ...serving, servingCheckedAt: stale, servingAt: stale }, sync, now))
      .toMatch(/older than 10 minutes/)

    const failed = { ...serving, servingAt: null, servingError: "Certificate not issued yet — we retry every minute" }
    expect(isDomainServing(failed, sync, now)).toBe(false)
    expect(domainStatusLine(failed, sync, now)).toContain("HTTPS ✗")
    expect(domainNextStep(failed, sync, now)).toBe(failed.servingError)
  })

  it("is not green when route sync has stopped", () => {
    const stopped = { lastSyncAt: stale, lastRouteWriteAt: stale }
    expect(isDomainServing(serving, stopped, now)).toBe(false)
    expect(domainStatusLine(serving, stopped, now)).toContain("Route ✗")
    expect(domainNextStep(serving, stopped, now)).toMatch(/retries every minute/)
  })

  it("summarizes dashboard counts from real serving state", () => {
    expect(dashboardDomainSummary([], sync, now)).toEqual({ count: 0, serving: 0 })
    expect(dashboardDomainSummary([serving], sync, now)).toEqual({ count: 1, serving: 1 })
    expect(dashboardDomainSummary([serving, { ...serving, servingAt: null, servingError: "no cert" }], sync, now))
      .toEqual({ count: 2, serving: 1 })
  })
})
