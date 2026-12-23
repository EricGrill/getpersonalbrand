import { beforeEach, describe, expect, it, vi } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { getServerSession } from "next-auth"
import AdminPage from "./page"

const db = vi.hoisted(() => ({
  lastSyncAt: new Date("2026-12-23T11:50:00Z") as Date | null,
  domains: [] as Array<{
    id: string
    domain: string
    status: string
    servingAt: Date | null
    servingError: string | null
    servingCheckedAt: Date | null
    site: { user: { username: string; email: string } }
  }>,
}))

vi.mock("next/navigation", () => ({
  notFound: vi.fn(() => { throw new Error("NEXT_NOT_FOUND") }),
}))
vi.mock("next-auth", () => ({ getServerSession: vi.fn() }))
vi.mock("@/lib/auth", () => ({ authOptions: {} }))
vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: vi.fn(async () => ({
        id: "admin", email: "eric@example.com", emailVerified: new Date(), disabledAt: null,
      })),
    },
    abuseReport: { findMany: vi.fn(async () => []) },
    site: { findMany: vi.fn(async () => []) },
    domain: {
      findMany: vi.fn(async () => db.domains),
    },
    domainPipeline: {
      findUnique: vi.fn(async () => ({ id: "default", lastSyncAt: db.lastSyncAt })),
    },
  },
}))

beforeEach(() => {
  vi.stubEnv("ADMIN_EMAILS", "eric@example.com")
  vi.mocked(getServerSession).mockResolvedValue({ user: { id: "admin" }, expires: "2027-01-01" })
  db.lastSyncAt = new Date("2026-12-23T11:50:00Z")
  db.domains = [{
    id: "domain-1",
    domain: "waiting.example",
    status: "verified",
    servingAt: null,
    servingError: "Certificate not issued yet — we retry every minute",
    servingCheckedAt: new Date("2026-12-23T11:51:00Z"),
    site: { user: { username: "alice", email: "alice@example.org" } },
  }]
})

describe("admin domain health", () => {
  it("lists verified domains that are not serving and the age of the last sync", async () => {
    vi.setSystemTime(new Date("2026-12-23T12:00:00Z"))
    const html = renderToStaticMarkup(await AdminPage({ searchParams: Promise.resolve({}) }))
    expect(html).toContain("waiting.example")
    expect(html).toContain("alice")
    expect(html).toContain("Certificate not issued yet")
    expect(html).toMatch(/last sync/i)
    expect(html).toMatch(/10 min ago/)
  })
})
