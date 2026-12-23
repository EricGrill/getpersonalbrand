import { afterEach, describe, expect, it, vi } from "vitest"
import {
  SERVING_FRESH_MS,
  dashboardDomainSummary,
  domainPipelineStatus,
  probeHttpsRelease,
} from "./domain-serving"

const now = new Date("2026-12-23T12:00:00Z")
const recent = new Date(now.getTime() - 2 * 60 * 1000)
const stale = new Date(now.getTime() - SERVING_FRESH_MS - 1000)

const verified = {
  status: "verified",
  lastError: null as string | null,
  servingAt: recent as Date | null,
  servingError: null as string | null,
  servingCheckedAt: recent as Date | null,
}

afterEach(() => vi.unstubAllGlobals())

describe("domainPipelineStatus", () => {
  it("is green only when DNS, a recent sync and a recent HTTPS probe all succeed", () => {
    const status = domainPipelineStatus(verified, recent, now)
    expect(status.green).toBe(true)
    expect(status.line).toBe("DNS ✓ · Route ✓ · HTTPS ✓ (checked 2 min ago)")
    expect(status.nextStep).toBeNull()
  })

  it("is not green when the HTTPS probe failed, even if DNS is verified", () => {
    const status = domainPipelineStatus({
      ...verified,
      servingAt: null,
      servingError: "Certificate not issued yet — we retry every minute",
      servingCheckedAt: recent,
    }, recent, now)
    expect(status.green).toBe(false)
    expect(status.httpsOk).toBe(false)
    expect(status.line).toContain("HTTPS ✗")
    expect(status.nextStep).toBe("Certificate not issued yet — we retry every minute")
  })

  it("is not green when the last serving check is older than 10 minutes", () => {
    const status = domainPipelineStatus({
      ...verified,
      servingAt: stale,
      servingCheckedAt: stale,
    }, recent, now)
    expect(status.green).toBe(false)
    expect(status.line).toMatch(/checked 1[01] min ago|stale/)
  })

  it("is not green when the route sync has not run in 10 minutes", () => {
    const status = domainPipelineStatus(verified, stale, now)
    expect(status.green).toBe(false)
    expect(status.routeOk).toBe(false)
    expect(status.line).toContain("Route ✗")
    expect(status.nextStep).toMatch(/sync/i)
  })

  it("is not green when the sync has never run", () => {
    const status = domainPipelineStatus(verified, null, now)
    expect(status.green).toBe(false)
    expect(status.routeOk).toBe(false)
  })
})

describe("probeHttpsRelease", () => {
  it("accepts a domain that serves release.json over HTTPS", async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify({ sha: "a".repeat(40) }), { status: 200 }))
    await expect(probeHttpsRelease("example.com", fetcher)).resolves.toEqual({ ok: true })
    expect(fetcher).toHaveBeenCalledWith("https://example.com/release.json", expect.objectContaining({
      redirect: "manual",
    }))
  })

  it("fails when the certificate is missing or the host does not answer", async () => {
    const fetcher = vi.fn().mockRejectedValue(new Error("certificate has expired"))
    await expect(probeHttpsRelease("example.com", fetcher)).resolves.toEqual({
      ok: false,
      error: "Certificate not issued yet — we retry every minute",
    })
  })

  it("fails when HTTPS answers without this app's release.json", async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response("not found", { status: 404 }))
    await expect(probeHttpsRelease("example.com", fetcher)).resolves.toMatchObject({ ok: false })
  })
})

describe("dashboardDomainSummary", () => {
  it("counts domains and reports how many are actually serving", () => {
    expect(dashboardDomainSummary([], recent, now)).toEqual({ count: 0, serving: 0, label: "None connected" })
    expect(dashboardDomainSummary([verified], recent, now)).toEqual({
      count: 1, serving: 1, label: "1 serving over HTTPS",
    })
    expect(dashboardDomainSummary([{
      ...verified, servingAt: null, servingError: "Certificate not issued yet — we retry every minute",
    }], recent, now)).toEqual({
      count: 1, serving: 0, label: "1 connected, 0 serving",
    })
  })
})
