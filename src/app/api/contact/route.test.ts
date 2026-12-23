import { beforeEach, afterEach, describe, expect, it, vi } from "vitest"
import { prisma } from "@/lib/prisma"
import { sendEmail } from "@/lib/email"
import { CONTACT_NOTICE_SUBJECT, CONTACT_SITE_LIMIT } from "@/lib/contact"
import { POST } from "./route"

// In-memory fixtures only: no database, no real email.
type SiteFixture = {
  id: string
  published: boolean
  suspendedAt: Date | null
  publishedContent: unknown
  user: { email: string; disabledAt: Date | null }
}

const store = vi.hoisted(() => ({
  sites: new Map<string, unknown>(),
  messages: [] as Array<Record<string, unknown>>,
  rateLimits: new Map<string, number>(),
}))

vi.mock("@/lib/prisma", () => ({
  prisma: {
    // Emulates the atomic upsert in rate-limit.ts so the real limiter logic runs.
    $queryRaw: vi.fn(async (_sql: TemplateStringsArray, key: string, windowStart: Date) => {
      const id = `${key}@${windowStart.toISOString()}`
      const count = (store.rateLimits.get(id) ?? 0) + 1
      store.rateLimits.set(id, count)
      return [{ count }]
    }),
    site: {
      findUnique: vi.fn(async ({ where }: { where: { id: string } }) => store.sites.get(where.id) ?? null),
    },
    contactMessage: {
      create: vi.fn(async ({ data }: { data: Record<string, unknown> }) => {
        const row = {
          id: `msg-${store.messages.length + 1}`,
          createdAt: new Date(),
          readAt: null,
          noticeSentAt: null,
          ...data,
        }
        store.messages.push(row)
        return row
      }),
      update: vi.fn(async ({ where, data }: { where: { id: string }; data: Record<string, unknown> }) => {
        const row = store.messages.find((message) => message.id === where.id)
        if (!row) throw new Error("Message not found")
        Object.assign(row, data)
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

const contactBlock = (showForm: boolean) => ({
  id: "b-contact",
  type: "contact",
  data: { title: "Get in Touch", email: null, calendarUrl: null, showForm },
})

function addSite(overrides: Partial<SiteFixture> = {}): SiteFixture {
  const site: SiteFixture = {
    id: "site-1",
    published: true,
    suspendedAt: null,
    publishedContent: [{ id: "b-hero", type: "hero", data: {} }, contactBlock(true)],
    user: { email: "owner@example.com", disabledAt: null },
    ...overrides,
  }
  store.sites.set(site.id, site)
  return site
}

let ipCounter = 0
function nextIp() {
  ipCounter += 1
  return `198.51.100.${ipCounter % 250}`
}

function post(body: unknown, ip = "203.0.113.7") {
  return POST(
    new Request("http://localhost/api/contact", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": ip },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  )
}

const valid = {
  siteId: "site-1",
  name: "Ada Visitor",
  email: "ada@example.org",
  message: "Hello!\nI would like to work with you.",
  website: "",
}

beforeEach(() => {
  vi.clearAllMocks()
  vi.useFakeTimers({ toFake: ["Date"] })
  vi.setSystemTime(new Date("2026-11-28T10:15:00Z"))
  store.sites.clear()
  store.messages.length = 0
  store.rateLimits.clear()
  vi.stubEnv("NEXTAUTH_URL", "https://getpersonalbrand.com")
  addSite()
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllEnvs()
})

describe("POST /api/contact", () => {
  it("stores one message and sends one plain-text notice to the owner (happy path)", async () => {
    const response = await post(valid)
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ ok: true })

    expect(store.messages).toHaveLength(1)
    expect(store.messages[0]).toMatchObject({
      siteId: "site-1",
      name: "Ada Visitor",
      email: "ada@example.org",
      message: "Hello!\nI would like to work with you.",
      noticeStatus: "sent",
      noticeAttempts: 1,
      noticeSentAt: new Date("2026-11-28T10:15:00Z"),
      noticeNextAttemptAt: null,
    })

    expect(sendEmailMock).toHaveBeenCalledTimes(1)
    const notice = sendEmailMock.mock.calls[0][0] as unknown as Record<string, unknown>
    expect(notice.to).toBe("owner@example.com")
    expect(notice.reply_to).toBe("ada@example.org")
    expect(notice.subject).toBe(CONTACT_NOTICE_SUBJECT)
    expect(notice.html).toBeUndefined()
    expect(notice.text).toContain("Hello!\nI would like to work with you.")
    expect(notice.text).toContain("Ada Visitor")
    expect(notice.text).toContain("https://getpersonalbrand.com/messages")
  })

  it("never puts visitor text in the subject or headers", async () => {
    const response = await post({ ...valid, name: "Bcc injector", message: "Subject: pwned\r\nBcc: x@evil.test" })
    expect(response.status).toBe(200)
    const notice = sendEmailMock.mock.calls[0][0] as unknown as Record<string, unknown>
    expect(notice.subject).toBe(CONTACT_NOTICE_SUBJECT)
    expect(String(notice.subject)).not.toContain("Bcc")
    expect(String(notice.subject)).not.toContain("injector")
    expect(Object.keys(notice).sort()).toEqual(["reply_to", "subject", "text", "to"])
  })

  it("rejects header-injection attempts in name and email", async () => {
    expect((await post({ ...valid, name: "Ada\r\nBcc: x@evil.test" })).status).toBe(400)
    expect((await post({ ...valid, email: "ada@example.org\r\nBcc: x@evil.test" })).status).toBe(400)
    expect(store.messages).toHaveLength(0)
    expect(sendEmailMock).not.toHaveBeenCalled()
  })

  it("returns 200 and stores nothing when the honeypot is filled", async () => {
    const response = await post({ ...valid, website: "https://spam.example" })
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ ok: true })
    expect(store.messages).toHaveLength(0)
    expect(sendEmailMock).not.toHaveBeenCalled()
    // A dropped bot post does not consume the visitor's or the site's quota.
    expect(store.rateLimits.size).toBe(0)
  })

  it("refuses the 6th post from one IP within an hour and allows it in the next hour", async () => {
    for (let i = 0; i < 5; i += 1) {
      expect((await post(valid, "192.0.2.10")).status).toBe(200)
    }
    const sixth = await post(valid, "192.0.2.10")
    expect(sixth.status).toBe(429)
    expect(store.messages).toHaveLength(5)
    expect(sendEmailMock).toHaveBeenCalledTimes(5)

    // Another visitor is unaffected.
    expect((await post(valid, "192.0.2.11")).status).toBe(200)

    vi.setSystemTime(new Date("2026-11-28T11:00:00Z"))
    expect((await post(valid, "192.0.2.10")).status).toBe(200)
  })

  it("refuses posts past 50 per day for one site", async () => {
    for (let i = 0; i < CONTACT_SITE_LIMIT; i += 1) {
      expect((await post(valid, nextIp())).status).toBe(200)
    }
    const over = await post(valid, "192.0.2.200")
    expect(over.status).toBe(429)
    expect(store.messages).toHaveLength(CONTACT_SITE_LIMIT)

    // A different site still accepts messages.
    addSite({ id: "site-2" })
    expect((await post({ ...valid, siteId: "site-2" }, "192.0.2.201")).status).toBe(200)
  })

  it("refuses when the published contact block has the form switched off", async () => {
    addSite({ publishedContent: [contactBlock(false)] })
    const response = await post(valid)
    expect(response.status).toBe(404)
    expect(store.messages).toHaveLength(0)
    expect(sendEmailMock).not.toHaveBeenCalled()
  })

  it("refuses when there is no contact block in the published snapshot", async () => {
    addSite({ publishedContent: [{ id: "b-hero", type: "hero", data: {} }] })
    expect((await post(valid)).status).toBe(404)
    addSite({ publishedContent: null })
    expect((await post(valid)).status).toBe(404)
    expect(store.messages).toHaveLength(0)
  })

  it("refuses unpublished, suspended, disabled-owner and unknown sites", async () => {
    addSite({ published: false })
    expect((await post(valid)).status).toBe(404)
    addSite({ suspendedAt: new Date() })
    expect((await post(valid)).status).toBe(404)
    addSite({ user: { email: "owner@example.com", disabledAt: new Date() } })
    expect((await post(valid)).status).toBe(404)
    expect((await post({ ...valid, siteId: "missing" })).status).toBe(404)
    expect(store.messages).toHaveLength(0)
    expect(sendEmailMock).not.toHaveBeenCalled()
  })

  it("validates input with zod", async () => {
    expect((await post({ ...valid, email: "not-an-email" })).status).toBe(400)
    expect((await post({ ...valid, name: "   " })).status).toBe(400)
    expect((await post({ ...valid, message: "" })).status).toBe(400)
    expect((await post({ ...valid, message: "x".repeat(5001) })).status).toBe(400)
    expect((await post({ name: "A", email: "a@example.org", message: "hi" })).status).toBe(400)
    expect((await post("{not json")).status).toBe(400)
    expect(store.messages).toHaveLength(0)
  })

  it("rejects oversized bodies before parsing", async () => {
    const response = await post({ ...valid, message: "x".repeat(20_000) })
    expect(response.status).toBe(413)
    expect(store.messages).toHaveLength(0)
  })

  it("stores a skipped notice without sending when email is not configured", async () => {
    const { emailConfigured } = await import("@/lib/email")
    vi.mocked(emailConfigured).mockReturnValueOnce(false)
    expect((await post(valid)).status).toBe(200)
    expect(store.messages).toHaveLength(1)
    expect(store.messages[0]).toMatchObject({
      noticeStatus: "skipped",
      noticeAttempts: 0,
      noticeSentAt: null,
      noticeNextAttemptAt: null,
    })
    expect(sendEmailMock).not.toHaveBeenCalled()
  })

  it("keeps the stored message and schedules a retry when the email provider fails", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {})
    sendEmailMock.mockRejectedValueOnce(new Error("Email delivery failed (HTTP 500)."))
    expect((await post(valid)).status).toBe(200)
    expect(store.messages).toHaveLength(1)
    expect(store.messages[0]).toMatchObject({
      noticeStatus: "failed",
      noticeAttempts: 1,
      noticeSentAt: null,
      noticeNextAttemptAt: new Date("2026-11-28T10:30:00Z"),
    })
    const logged = JSON.stringify(error.mock.calls)
    expect(logged).not.toContain("ada@example.org")
    expect(logged).not.toContain("work with you")
  })

  it("returns 500 without leaking details when storage fails", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {})
    vi.mocked(prisma.contactMessage.create).mockRejectedValueOnce(new Error("db down"))
    const response = await post(valid)
    expect(response.status).toBe(500)
    expect(JSON.stringify(await response.json())).not.toContain("db down")
    expect(sendEmailMock).not.toHaveBeenCalled()
    expect(error).toHaveBeenCalled()
  })
})
