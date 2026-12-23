import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { getServerSession } from "next-auth"
import AdminPage from "./page"
import { POST as REPORT } from "@/app/api/reports/route"
import { POST as SUSPEND } from "@/app/api/admin/sites/[id]/suspend/route"
import { POST as UNSUSPEND } from "@/app/api/admin/sites/[id]/unsuspend/route"
import { POST as DISABLE } from "@/app/api/admin/users/[id]/disable/route"
import { POST as RESOLVE } from "@/app/api/admin/reports/[id]/resolve/route"

type User = { id: string; email: string; username: string; emailVerified: Date | null; disabledAt: Date | null }
type Site = { id: string; userId: string; published: boolean; suspendedAt: Date | null; suspendedReason: string | null; createdAt: Date }
type Notice = { noticeStatus: "sent" | "failed" | "skipped"; createdAt: Date }
type Report = {
  id: string
  siteId: string
  reason: string
  details: string | null
  reporterEmail: string | null
  createdAt: Date
  resolvedAt: Date | null
  resolution: string | null
}

// In-memory stand-in for the Prisma calls admin.ts and the report route make.
const db = vi.hoisted(() => ({
  users: [] as User[],
  sites: [] as Site[],
  reports: [] as Report[],
  notices: [] as Notice[],
  rateLimits: new Map<string, number>(),
}))

vi.mock("next/navigation", () => ({
  notFound: vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND")
  }),
  useRouter: () => ({ refresh: vi.fn() }),
}))
vi.mock("next-auth", () => ({ getServerSession: vi.fn() }))
vi.mock("@/lib/auth", () => ({ authOptions: {} }))
vi.mock("@/lib/email", () => ({ emailConfigured: () => false, sendEmail: vi.fn() }))
vi.mock("@/lib/prisma", () => {
  const siteView = (site: Site) => ({ ...site, user: db.users.find((u) => u.id === site.userId)! })
  const byId = <T extends { id: string }>(rows: T[], id: string) => rows.filter((row) => row.id === id)
  const update = (table: "users" | "sites" | "reports") =>
    vi.fn(async ({ where, data }: { where: { id: string }; data: Record<string, unknown> }) => {
      const hits = byId<{ id: string }>(db[table], where.id)
      hits.forEach((row) => Object.assign(row, data))
      return { count: hits.length }
    })
  return {
    prisma: {
      $queryRaw: vi.fn(async (_sql: TemplateStringsArray, key: string, windowStart: Date) => {
        const id = `${key}@${windowStart.toISOString()}`
        const count = (db.rateLimits.get(id) ?? 0) + 1
        db.rateLimits.set(id, count)
        return [{ count }]
      }),
      user: {
        findUnique: vi.fn(async ({ where }: { where: { id?: string; username?: string } }) => {
          const user = db.users.find((u) => (where.id ? u.id === where.id : u.username === where.username))
          if (!user) return null
          return { ...user, site: db.sites.find((s) => s.userId === user.id) ?? null }
        }),
        updateMany: update("users"),
      },
      contactMessage: {
        count: vi.fn(async ({ where }: { where: { noticeStatus: Notice["noticeStatus"]; createdAt: { gte: Date } } }) =>
          db.notices.filter((notice) =>
            notice.noticeStatus === where.noticeStatus && notice.createdAt >= where.createdAt.gte
          ).length
        ),
      },
      site: {
        updateMany: update("sites"),
        findMany: vi.fn(async ({ where }: { where?: { OR: Array<{ user: Record<string, { contains: string }> }> } }) => {
          let rows = [...db.sites].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).map(siteView)
          if (where) {
            rows = rows.filter((row) =>
              where.OR.some(({ user }) =>
                Object.entries(user).some(([field, { contains }]) =>
                  String(row.user[field as keyof User]).toLowerCase().includes(contains.toLowerCase()),
                ),
              ),
            )
          }
          return rows
        }),
      },
      abuseReport: {
        create: vi.fn(async ({ data }: { data: Omit<Report, "id" | "createdAt" | "resolvedAt" | "resolution"> }) => {
          const row: Report = { id: `rep-${db.reports.length + 1}`, createdAt: new Date(), resolvedAt: null, resolution: null, ...data }
          db.reports.push(row)
          return row
        }),
        findMany: vi.fn(async () =>
          db.reports
            .filter((r) => r.resolvedAt === null)
            .map((r) => ({ ...r, site: siteView(db.sites.find((s) => s.id === r.siteId)!) })),
        ),
        updateMany: update("reports"),
      },
    },
  }
})

const sessionMock = vi.mocked(getServerSession)
const signedInAs = (userId: string | null) =>
  sessionMock.mockResolvedValue(userId ? { user: { id: userId, username: userId }, expires: "2027-01-01" } : null)

const ctx = (id: string) => ({ params: Promise.resolve({ id }) })
const jsonPost = (url: string, body?: unknown) =>
  new Request(`http://localhost${url}`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": "203.0.113.9" },
    body: body === undefined ? undefined : JSON.stringify(body),
  })

const routes = [
  { name: "POST /api/admin/sites/[id]/suspend", call: () => SUSPEND(jsonPost("/api/admin/sites/site-alice/suspend", { reason: "Phishing" }), ctx("site-alice")) },
  { name: "POST /api/admin/sites/[id]/unsuspend", call: () => UNSUSPEND(jsonPost("/api/admin/sites/site-alice/unsuspend"), ctx("site-alice")) },
  { name: "POST /api/admin/users/[id]/disable", call: () => DISABLE(jsonPost("/api/admin/users/alice/disable"), ctx("alice")) },
  { name: "POST /api/admin/reports/[id]/resolve", call: () => RESOLVE(jsonPost("/api/admin/reports/rep-1/resolve", { note: "Removed" }), ctx("rep-1")) },
]

const renderAdmin = async (q?: string) =>
  renderToStaticMarkup(await AdminPage({ searchParams: Promise.resolve(q ? { q } : {}) }))

function snapshot() {
  return JSON.stringify({ users: db.users, sites: db.sites, reports: db.reports })
}

let info: MockInstance<typeof console.info>

beforeEach(() => {
  vi.clearAllMocks()
  const verified = new Date("2026-11-01T00:00:00Z")
  db.users = [
    { id: "admin", email: "Eric@Example.com", username: "eric", emailVerified: verified, disabledAt: null },
    { id: "unverified", email: "second@example.com", username: "second", emailVerified: null, disabledAt: null },
    { id: "disabled-admin", email: "third@example.com", username: "third", emailVerified: verified, disabledAt: verified },
    { id: "alice", email: "alice@example.org", username: "alice", emailVerified: verified, disabledAt: null },
  ]
  db.sites = [
    { id: "site-eric", userId: "admin", published: true, suspendedAt: null, suspendedReason: null, createdAt: new Date("2026-11-20T00:00:00Z") },
    { id: "site-alice", userId: "alice", published: true, suspendedAt: null, suspendedReason: null, createdAt: new Date("2026-11-28T00:00:00Z") },
  ]
  db.reports = [
    { id: "rep-1", siteId: "site-alice", reason: "spam", details: null, reporterEmail: null, createdAt: new Date(), resolvedAt: null, resolution: null },
  ]
  const now = Date.now()
  db.notices = [
    { noticeStatus: "failed", createdAt: new Date(now - 24 * 60 * 60 * 1000) },
    { noticeStatus: "skipped", createdAt: new Date(now - 2 * 24 * 60 * 60 * 1000) },
    { noticeStatus: "failed", createdAt: new Date(now - 8 * 24 * 60 * 60 * 1000) },
    { noticeStatus: "sent", createdAt: new Date(now - 24 * 60 * 60 * 1000) },
  ]
  db.rateLimits.clear()
  vi.stubEnv("ADMIN_EMAILS", "eric@example.com,second@example.com,third@example.com")
  vi.stubEnv("NEXT_PUBLIC_APP_DOMAIN", "getpersonalbrand.com")
  vi.stubEnv("NEXT_PUBLIC_SITE_URL_MODE", "path")
  info = vi.spyOn(console, "info").mockImplementation(() => {})
})

afterEach(() => {
  vi.unstubAllEnvs()
})

const outsiders: Array<[string, () => void]> = [
  ["a signed-out visitor", () => signedInAs(null)],
  ["a signed-in user not in ADMIN_EMAILS", () => signedInAs("alice")],
  ["a listed admin whose email is not verified", () => signedInAs("unverified")],
  ["a listed admin whose account is disabled", () => signedInAs("disabled-admin")],
  ["a session for a deleted user", () => signedInAs("ghost")],
  ["the admin when ADMIN_EMAILS is unset", () => {
    vi.stubEnv("ADMIN_EMAILS", "")
    signedInAs("admin")
  }],
]

describe.each(outsiders)("%s", (_label, arrange) => {
  beforeEach(() => arrange())

  it("gets the not-found page for /admin", async () => {
    await expect(renderAdmin()).rejects.toThrow("NEXT_NOT_FOUND")
    await expect(renderAdmin("alice")).rejects.toThrow("NEXT_NOT_FOUND")
  })

  it.each(routes)("gets 404 from $name and changes nothing", async ({ call }) => {
    const before = snapshot()
    const response = await call()
    expect(response.status).toBe(404)
    expect(snapshot()).toBe(before)
    expect(info).not.toHaveBeenCalled()
  })
})

describe("an admin", () => {
  beforeEach(() => signedInAs("admin"))

  it("sees a visitor's new report in the open queue with a link to the site", async () => {
    signedInAs(null)
    const report = await REPORT(jsonPost("/api/reports", { site: "alice", reason: "impersonation", details: "Pretends to be <b>me</b>" }))
    expect(report.status).toBe(200)

    signedInAs("admin")
    const html = await renderAdmin()
    expect(html).toContain("Open reports (2)")
    expect(html).toContain("Impersonation")
    expect(html).toContain("Pretends to be &lt;b&gt;me&lt;/b&gt;")
    expect(html).toContain('href="https://getpersonalbrand.com/site/alice"')
  })

  it("counts only failed and skipped contact notices from the last seven days", async () => {
    const html = await renderAdmin()
    expect(html).toContain("Contact notice email, last 7 days")
    expect(html).toContain('<span class="font-semibold text-gray-900">1</span> failed')
    expect(html).toContain('<span class="font-semibold text-gray-900">1</span> skipped')
    expect(html).toContain("Check the email configuration and Resend delivery.")
  })

  it("lists the newest sites first and searches by username or email", async () => {
    const html = await renderAdmin()
    expect(html.indexOf("alice@example.org")).toBeLessThan(html.indexOf("Eric@Example.com"))

    const byEmail = await renderAdmin("ALICE@example")
    expect(byEmail.split('data-testid="admin-site"')).toHaveLength(2 + 2) // one search hit plus two newest rows
    expect(await renderAdmin("nobody-matches")).toContain("No sites match.")
  })

  it("suspends a site with a reason, then lifts the suspension", async () => {
    const suspended = await routes[0].call()
    expect(suspended.status).toBe(200)
    const site = db.sites.find((s) => s.id === "site-alice")!
    expect(site.suspendedAt).toBeInstanceOf(Date)
    expect(site.suspendedReason).toBe("Phishing")
    expect(await renderAdmin()).toContain("Suspended: Phishing")

    const lifted = await routes[1].call()
    expect(lifted.status).toBe(200)
    expect(site.suspendedAt).toBeNull()
    expect(site.suspendedReason).toBeNull()

    const lines = info.mock.calls.map(([line]) => String(line))
    expect(lines).toHaveLength(2)
    expect(lines[0]).toContain('"action":"site.suspend"')
    expect(lines[1]).toContain('"action":"site.unsuspend"')
    for (const line of lines) {
      expect(line).toContain('"adminId":"admin"')
      expect(line).toContain('"targetId":"site-alice"')
    }
  })

  it("requires a reason to suspend and 404s for an unknown site", async () => {
    expect((await SUSPEND(jsonPost("/api/admin/sites/site-alice/suspend", {}), ctx("site-alice"))).status).toBe(400)
    expect((await SUSPEND(jsonPost("/api/admin/sites/site-alice/suspend", { reason: "  " }), ctx("site-alice"))).status).toBe(400)
    expect((await SUSPEND(jsonPost("/api/admin/sites/x/suspend", { reason: "Spam" }), ctx("x"))).status).toBe(404)
    expect((await UNSUSPEND(jsonPost("/api/admin/sites/x/unsuspend"), ctx("x"))).status).toBe(404)
    expect(db.sites.every((s) => s.suspendedAt === null)).toBe(true)
    expect(info).not.toHaveBeenCalled()
  })

  it("disables a user, but not their own account", async () => {
    expect((await routes[2].call()).status).toBe(200)
    expect(db.users.find((u) => u.id === "alice")!.disabledAt).toBeInstanceOf(Date)
    expect(String(info.mock.calls[0][0])).toContain('"action":"user.disable","adminId":"admin"')

    expect((await DISABLE(jsonPost("/api/admin/users/admin/disable"), ctx("admin"))).status).toBe(400)
    expect(db.users.find((u) => u.id === "admin")!.disabledAt).toBeNull()
    expect((await DISABLE(jsonPost("/api/admin/users/x/disable"), ctx("x"))).status).toBe(404)
  })

  it("resolves a report with a note and drops it from the queue", async () => {
    expect((await RESOLVE(jsonPost("/api/admin/reports/rep-1/resolve", {}), ctx("rep-1"))).status).toBe(400)
    expect((await routes[3].call()).status).toBe(200)
    expect(db.reports[0]).toMatchObject({ resolution: "Removed" })
    expect(db.reports[0].resolvedAt).toBeInstanceOf(Date)
    expect(await renderAdmin()).toContain("No open reports.")
    expect(String(info.mock.calls[0][0])).toContain('"action":"report.resolve","adminId":"admin"')
    expect(String(info.mock.calls[0][0])).not.toContain("Removed")
    expect((await RESOLVE(jsonPost("/api/admin/reports/x/resolve", { note: "n" }), ctx("x"))).status).toBe(404)
  })
})
