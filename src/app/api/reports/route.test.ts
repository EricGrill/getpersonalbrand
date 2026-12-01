import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { emailConfigured, sendEmail } from "@/lib/email"
import { REPORT_IP_LIMIT, REPORT_NOTICE_SUBJECT } from "./report"
import { POST } from "./route"

// In-memory fixtures only: no database, no real email.
const store = vi.hoisted(() => ({
  users: new Map<string, { username: string; site: { id: string } | null }>(),
  reports: [] as Array<Record<string, unknown>>,
  rateLimits: new Map<string, number>(),
}))

vi.mock("@/lib/auth", () => ({ authOptions: {} }))
vi.mock("next-auth", () => ({ getServerSession: vi.fn(async () => null) }))
vi.mock("@/lib/prisma", () => ({
  prisma: {
    // Emulates the atomic upsert in rate-limit.ts so the real limiter logic runs.
    $queryRaw: vi.fn(async (_sql: TemplateStringsArray, key: string, windowStart: Date) => {
      const id = `${key}@${windowStart.toISOString()}`
      const count = (store.rateLimits.get(id) ?? 0) + 1
      store.rateLimits.set(id, count)
      return [{ count }]
    }),
    user: {
      findUnique: vi.fn(async ({ where }: { where: { username: string } }) => store.users.get(where.username) ?? null),
    },
    abuseReport: {
      create: vi.fn(async ({ data }: { data: Record<string, unknown> }) => {
        const row = { id: `rep-${store.reports.length + 1}`, createdAt: new Date(), ...data }
        store.reports.push(row)
        return row
      }),
    },
  },
}))
vi.mock("@/lib/email", () => ({
  emailConfigured: vi.fn(() => true),
  sendEmail: vi.fn(async () => ({ sent: true })),
}))

const sendEmailMock = vi.mocked(sendEmail)

function post(body: unknown, ip = "203.0.113.7") {
  return POST(
    new Request("http://localhost/api/reports", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": ip },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  )
}

const valid = {
  site: "alice",
  reason: "phishing",
  details: "Asks visitors for their bank password.",
  reporterEmail: "reporter@example.org",
  website: "",
}

beforeEach(() => {
  vi.clearAllMocks()
  vi.useFakeTimers({ toFake: ["Date"] })
  vi.setSystemTime(new Date("2026-11-29T10:15:00Z"))
  store.users.clear()
  store.reports.length = 0
  store.rateLimits.clear()
  store.users.set("alice", { username: "alice", site: { id: "site-alice" } })
  vi.stubEnv("ADMIN_EMAILS", "eric@example.com, Second@Example.com")
  vi.stubEnv("NEXT_PUBLIC_APP_DOMAIN", "getpersonalbrand.com")
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllEnvs()
})

describe("POST /api/reports", () => {
  it("stores the report and emails each admin a fixed-subject notice", async () => {
    const response = await post(valid)
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ ok: true })

    expect(store.reports).toEqual([
      expect.objectContaining({
        siteId: "site-alice",
        reason: "phishing",
        details: "Asks visitors for their bank password.",
        reporterEmail: "reporter@example.org",
      }),
    ])

    expect(sendEmailMock).toHaveBeenCalledTimes(2)
    const recipients = sendEmailMock.mock.calls.map(([message]) => message.to)
    expect(recipients).toEqual(["eric@example.com", "second@example.com"])
    const notice = sendEmailMock.mock.calls[0][0]
    expect(notice.subject).toBe(REPORT_NOTICE_SUBJECT)
    expect(notice.text).toContain("Site: alice")
    expect(notice.text).toContain("Reason: Phishing or scam")
    expect(notice.text).toContain("bank password")
    expect(notice.text).toContain("https://getpersonalbrand.com/admin")
  })

  it("accepts a report with only a site and a reason", async () => {
    expect((await post({ site: "Alice", reason: "spam" })).status).toBe(200)
    expect((await post({ site: "alice", reason: "other", details: "  ", reporterEmail: "" })).status).toBe(200)
    expect(store.reports).toHaveLength(2)
    expect(store.reports[0]).toMatchObject({ siteId: "site-alice", reason: "spam", details: null, reporterEmail: null })
    expect(store.reports[1]).toMatchObject({ details: null, reporterEmail: null })
  })

  it.each(["phishing", "impersonation", "spam", "illegal_content", "other"])("accepts the %s reason", async (reason) => {
    expect((await post({ site: "alice", reason }, `192.0.2.${reason.length}`)).status).toBe(200)
  })

  it("validates input with zod", async () => {
    expect((await post({ ...valid, reason: "dislike" })).status).toBe(400)
    expect((await post({ ...valid, reason: undefined })).status).toBe(400)
    expect((await post({ ...valid, site: "" })).status).toBe(400)
    expect((await post({ ...valid, site: undefined })).status).toBe(400)
    expect((await post({ ...valid, reporterEmail: "not-an-email" })).status).toBe(400)
    expect((await post({ ...valid, details: "x".repeat(5001) })).status).toBe(400)
    expect((await post("{not json")).status).toBe(400)
    expect(store.reports).toHaveLength(0)
    expect(sendEmailMock).not.toHaveBeenCalled()
  })

  it("rejects oversized bodies before parsing", async () => {
    expect((await post({ ...valid, details: "x".repeat(20_000) })).status).toBe(413)
    expect(store.reports).toHaveLength(0)
  })

  it("returns 404 for a username with no site", async () => {
    expect((await post({ ...valid, site: "nobody" })).status).toBe(404)
    store.users.set("bob", { username: "bob", site: null })
    expect((await post({ ...valid, site: "bob" })).status).toBe(404)
    expect(store.reports).toHaveLength(0)
  })

  it("drops honeypot posts without storing or counting them", async () => {
    const response = await post({ ...valid, website: "https://spam.example" })
    expect(response.status).toBe(200)
    expect(store.reports).toHaveLength(0)
    expect(store.rateLimits.size).toBe(0)
  })

  it(`refuses report ${REPORT_IP_LIMIT + 1} from one IP within an hour and allows it the next hour`, async () => {
    for (let i = 0; i < REPORT_IP_LIMIT; i += 1) {
      expect((await post(valid, "192.0.2.10")).status).toBe(200)
    }
    expect((await post(valid, "192.0.2.10")).status).toBe(429)
    expect(store.reports).toHaveLength(REPORT_IP_LIMIT)

    // Another visitor is unaffected.
    expect((await post(valid, "192.0.2.11")).status).toBe(200)

    vi.setSystemTime(new Date("2026-11-29T11:00:00Z"))
    expect((await post(valid, "192.0.2.10")).status).toBe(200)
  })

  it("stores the report without email when email is not configured or ADMIN_EMAILS is unset", async () => {
    vi.mocked(emailConfigured).mockReturnValueOnce(false)
    expect((await post(valid)).status).toBe(200)
    vi.stubEnv("ADMIN_EMAILS", "")
    expect((await post(valid)).status).toBe(200)
    expect(store.reports).toHaveLength(2)
    expect(sendEmailMock).not.toHaveBeenCalled()
  })

  it("keeps the report when the email provider fails and logs no reporter data", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {})
    sendEmailMock.mockRejectedValue(new Error("Email delivery failed (HTTP 500)."))
    expect((await post(valid)).status).toBe(200)
    expect(store.reports).toHaveLength(1)
    const logged = JSON.stringify(error.mock.calls)
    expect(logged).not.toContain("reporter@example.org")
    expect(logged).not.toContain("bank password")
  })
})
