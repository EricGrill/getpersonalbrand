import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { Prisma, type Domain } from "@prisma/client"
import { checkDns, DnsUnavailable } from "./domain-dns"
import { addDomain, CLAIM_MS, DomainError, normalizeDomain, refreshDomains, releaseDomain, verifyDomain } from "./domains"
import { rateLimit } from "./rate-limit"

const db = vi.hoisted(() => ({
  $queryRaw: vi.fn(),
  domain: { findUnique: vi.fn(), findMany: vi.fn(), count: vi.fn(), create: vi.fn(), update: vi.fn(), delete: vi.fn() },
  domainPipeline: { upsert: vi.fn(), findUnique: vi.fn() },
}))
const transaction = vi.hoisted(() => vi.fn())
vi.mock("./prisma", () => ({ prisma: { $transaction: transaction, domain: db.domain, domainPipeline: db.domainPipeline } }))
vi.mock("./rate-limit", () => ({ rateLimit: vi.fn() }))
vi.mock("./domain-dns", async (importOriginal) => ({
  ...await importOriginal<typeof import("./domain-dns")>(), checkDns: vi.fn(),
}))

const rows = new Map<string, Domain>()
function seed(overrides: Partial<Domain> = {}) {
  const row: Domain = {
    id: "domain-1", siteId: "site-1", domain: "example.com", status: "pending_verification", verifiedAt: null,
    verification: { token: "token-1" }, lastCheckedAt: null, lastError: null, createdAt: new Date(),
    servingAt: null, servingCheckedAt: null, servingError: null, ...overrides,
  }
  rows.set(row.id, row)
  return row
}
const dns = (owned: boolean, pointed: boolean) => vi.mocked(checkDns).mockResolvedValue({ owned, pointed })

beforeEach(() => {
  vi.clearAllMocks()
  rows.clear()
  vi.stubEnv("NEXT_PUBLIC_APP_DOMAIN", "getpersonalbrand.com")
  vi.stubEnv("CUSTOM_DOMAIN_IP", "192.0.2.10")
  dns(false, false)
  vi.mocked(rateLimit).mockResolvedValue({ ok: true, remaining: 1 })
  transaction.mockImplementation(async (callback: (tx: typeof db) => Promise<unknown>) => callback(db))
  db.$queryRaw.mockResolvedValue([{ id: "site-1" }])
  db.domain.findUnique.mockImplementation(async ({ where }: { where: { id?: string; domain?: string } }) => {
    const row = where.id ? rows.get(where.id) : [...rows.values()].find((row) => row.domain === where.domain)
    return row ? { ...row, site: { userId: "user-1" } } : null
  })
  db.domain.count.mockImplementation(async ({ where }: { where: { siteId: string } }) =>
    [...rows.values()].filter((row) => row.siteId === where.siteId).length)
  db.domain.create.mockImplementation(async ({ data }: { data: Partial<Domain> }) => seed({ id: "new", ...data }))
  db.domain.update.mockImplementation(async ({ where, data }: { where: { id: string }; data: Partial<Domain> }) => {
    const row = { ...rows.get(where.id)!, ...data }
    rows.set(where.id, row)
    return row
  })
  db.domain.delete.mockImplementation(async ({ where }: { where: { id: string } }) => { rows.delete(where.id) })
  db.domainPipeline.upsert.mockResolvedValue({ id: "default", lastSyncAt: new Date() })
  db.domain.findMany.mockResolvedValue([])
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ sha: "c".repeat(40) }), { status: 200 })))
})
afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe("normalizeDomain", () => {
  it("normalizes case, surrounding whitespace, punycode and an absolute DNS name", () => {
    expect(normalizeDomain("  BÜCHER.Example.  ")).toBe("xn--bcher-kva.example")
    expect(normalizeDomain("WWW.Example.COM")).toBe("www.example.com")
  })

  it.each([
    "", "localhost", "https://example.com", "example.com/path", "example.com:443",
    "a@example.com", "example.com?x=1", "example.com#x", "example.com\\path",
    "example .com", "127.0.0.1", "2130706433", "[::1]", "-bad.example",
    "bad-.example", "bad..example", "bad_name.example", `${"a".repeat(64)}.example`,
    null, 42, {},
  ])("rejects invalid hostname %j", (input) => {
    expect(() => normalizeDomain(input)).toThrow(DomainError)
  })

  it.each(["getpersonalbrand.com", "x.getpersonalbrand.com", "GETPERSONALBRAND.COM."])("rejects reserved app host %s", (input) => {
    expect(() => normalizeDomain(input)).toThrow("app domain")
  })

  it("also protects the configured app domain and its subdomains", () => {
    vi.stubEnv("NEXT_PUBLIC_APP_DOMAIN", "brand.example")
    expect(() => normalizeDomain("brand.example")).toThrow("app domain")
    expect(() => normalizeDomain("tenant.brand.example")).toThrow("app domain")
    expect(normalizeDomain("notbrand.example")).toBe("notbrand.example")
  })
})

describe("adding a domain", () => {
  it("returns the two records to set, with a fresh secret token", async () => {
    const added = await addDomain("site-1", "user-1", "EXAMPLE.COM")
    const { token, records } = added.verification as { token: string; records: unknown }
    expect(added).toMatchObject({ domain: "example.com", status: "pending_verification", verifiedAt: null })
    expect(token).toMatch(/^gpb-verify-[0-9a-f]{32}$/)
    expect(records).toEqual([
      { type: "A", name: "example.com", value: "192.0.2.10" },
      { type: "TXT", name: "_getpersonalbrand.example.com", value: token },
    ])
  })
  it("rejects a domain another site is still setting up or has connected", async () => {
    seed({ siteId: "site-2" })
    await expect(addDomain("site-1", "user-1", "example.com")).rejects.toMatchObject({ status: 409 })
    seed({ siteId: "site-2", status: "verified", verifiedAt: new Date(0), createdAt: new Date(0) })
    await expect(addDomain("site-1", "user-1", "example.com")).rejects.toMatchObject({ status: 409 })
  })
  it("releases a claim nobody proved in time", async () => {
    seed({ siteId: "site-2", createdAt: new Date(Date.now() - CLAIM_MS - 1000) })
    expect(await addDomain("site-1", "user-1", "example.com")).toMatchObject({ id: "new", siteId: "site-1" })
    expect(rows.has("domain-1")).toBe(false)
  })
  it("rejects a third domain", async () => {
    seed(); seed({ id: "domain-2", domain: "two.example" })
    await expect(addDomain("site-1", "user-1", "three.example")).rejects.toThrow("at most 2")
  })
  it("maps a simultaneous claim to a conflict", async () => {
    transaction.mockRejectedValueOnce(new Prisma.PrismaClientKnownRequestError("dup", { code: "P2002", clientVersion: "test" }))
    await expect(addDomain("site-1", "user-1", "example.com")).rejects.toMatchObject({ status: 409 })
  })
  it("rejects a site the user does not own", async () => {
    db.$queryRaw.mockResolvedValueOnce([])
    await expect(addDomain("site-1", "user-2", "example.com")).rejects.toMatchObject({ status: 404 })
  })
  it("is off without a server address", async () => {
    vi.stubEnv("CUSTOM_DOMAIN_IP", "")
    await expect(addDomain("site-1", "user-1", "example.com")).rejects.toMatchObject({ status: 503 })
  })
})

describe("checking a domain", () => {
  it("connects only when owned and pointed here", async () => {
    seed(); dns(true, true)
    expect(await verifyDomain("domain-1", "user-1")).toMatchObject({ status: "verified", verifiedAt: expect.any(Date), lastError: null })
    expect(checkDns).toHaveBeenCalledWith("example.com", "token-1")
  })
  it("never connects a domain that already points here without proof of ownership", async () => {
    seed(); dns(false, true)
    expect(await verifyDomain("domain-1", "user-1")).toMatchObject({
      status: "pending_verification", verifiedAt: null, lastError: expect.stringContaining("TXT record"),
    })
  })
  it("explains a wrong address", async () => {
    seed(); dns(true, false)
    expect(await verifyDomain("domain-1", "user-1")).toMatchObject({ status: "misconfigured", lastError: expect.stringContaining("192.0.2.10") })
  })
  it("keeps a connected domain when the TXT record is removed later", async () => {
    const since = new Date(1000)
    seed({ status: "verified", verifiedAt: since }); dns(false, true)
    expect(await verifyDomain("domain-1", "user-1")).toMatchObject({ status: "verified", verifiedAt: since })
    expect(rateLimit).not.toHaveBeenCalled()
  })
  it("disconnects a domain that moved away and asks for proof again", async () => {
    seed({ status: "verified", verifiedAt: new Date() }); dns(false, false)
    expect(await verifyDomain("domain-1", "user-1")).toMatchObject({ status: "misconfigured", verifiedAt: null })
    dns(false, true)
    expect(await verifyDomain("domain-1", "user-1")).toMatchObject({ status: "pending_verification" })
  })
  it("keeps a working domain online when DNS lookups fail", async () => {
    seed({ status: "verified", verifiedAt: new Date() })
    vi.mocked(checkDns).mockRejectedValue(new DnsUnavailable("no answer"))
    await expect(verifyDomain("domain-1", "user-1")).rejects.toMatchObject({ status: 502, domain: { status: "verified" } })
  })
  it("waits when the daily certificate allowance is spent", async () => {
    seed(); dns(true, true)
    vi.mocked(rateLimit).mockResolvedValue({ ok: false, remaining: 0 })
    expect(await verifyDomain("domain-1", "user-1")).toMatchObject({ verifiedAt: null, lastError: expect.stringContaining("tomorrow") })
  })
  it.each([verifyDomain, releaseDomain])("rejects another user's domain", async (operation) => {
    seed()
    await expect(operation("domain-1", "user-2")).rejects.toMatchObject({ status: 404 })
    expect(rows.size).toBe(1)
  })
  it("removes a domain", async () => {
    seed()
    await releaseDomain("domain-1", "user-1")
    expect(rows.size).toBe(0)
  })
})

it("rechecks due domains and lists the connected ones even if a check fails", async () => {
  seed(); dns(true, true)
  db.domain.findMany
    .mockResolvedValueOnce([{ id: "gone" }, { id: "domain-1" }])
    .mockResolvedValueOnce([{ id: "domain-1", domain: "example.com" }])
    .mockResolvedValueOnce([{ domain: "example.com" }])
  expect(await refreshDomains()).toEqual(["example.com"])
  expect(rows.get("domain-1")?.status).toBe("verified")
  expect(db.domainPipeline.upsert).toHaveBeenCalled()
})

it("records lastSyncAt and stores HTTPS probe results for verified domains", async () => {
  const servingAt = new Date("2026-12-23T12:00:00Z")
  vi.setSystemTime(servingAt)
  seed({ status: "verified", verifiedAt: servingAt, lastCheckedAt: servingAt })
  db.domain.findMany
    .mockResolvedValueOnce([])
    .mockResolvedValueOnce([{ id: "domain-1", domain: "example.com" }])
    .mockResolvedValueOnce([{ domain: "example.com" }])
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ sha: "b".repeat(40) }), { status: 200 })))

  expect(await refreshDomains(servingAt)).toEqual(["example.com"])
  expect(rows.get("domain-1")).toMatchObject({ servingError: null, servingAt, servingCheckedAt: servingAt })
  expect(db.domainPipeline.upsert).toHaveBeenCalledWith(expect.objectContaining({
    update: { lastSyncAt: servingAt },
  }))
})

it("stores a serving error when the HTTPS probe fails", async () => {
  const checkedAt = new Date("2026-12-23T12:00:00Z")
  vi.setSystemTime(checkedAt)
  seed({ status: "verified", verifiedAt: checkedAt, lastCheckedAt: checkedAt })
  db.domain.findMany
    .mockResolvedValueOnce([])
    .mockResolvedValueOnce([{ id: "domain-1", domain: "example.com" }])
    .mockResolvedValueOnce([{ domain: "example.com" }])
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("unable to verify the first certificate")))

  expect(await refreshDomains(checkedAt)).toEqual(["example.com"])
  expect(rows.get("domain-1")?.servingAt).toBeNull()
  expect(rows.get("domain-1")?.servingError).toMatch(/Certificate not issued yet/)
})
