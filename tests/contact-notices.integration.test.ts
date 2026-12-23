import { randomUUID } from "node:crypto"
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest"
import { prisma } from "../src/lib/prisma"
import { POST } from "../src/app/api/contact/route"
import { countRecentContactNoticeProblems } from "../src/lib/admin"
import { retryContactNotices } from "../src/lib/contact"

vi.mock("../src/lib/prisma", async () => {
  const { PrismaClient } = await import("@prisma/client")
  return {
    prisma: new PrismaClient({
      datasources: { db: { url: process.env.TEST_DATABASE_URL ?? "postgresql://unused:unused@localhost:5432/unused" } },
    }),
  }
})

const databaseConfigured = Boolean(process.env.TEST_DATABASE_URL)
const prefix = `contact-notice-test-${randomUUID()}`
const ip = "192.0.2.42"
const content = [{ id: "contact", type: "contact", data: { showForm: true } }]

function submit(siteId: string) {
  return POST(new Request("http://localhost/api/contact", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": ip },
    body: JSON.stringify({
      siteId,
      name: "Ada Visitor",
      email: "ada@example.org",
      message: "Integration test inquiry",
      website: "",
    }),
  }))
}

describe.skipIf(!databaseConfigured)("contact notices against PostgreSQL", () => {
  let siteId = ""

  beforeAll(async () => {
    const user = await prisma.user.create({
      data: {
        email: `${prefix}@example.com`,
        username: prefix,
        site: { create: { published: true, content, publishedContent: content, publishedAt: new Date() } },
      },
      include: { site: true },
    })
    siteId = user.site!.id
  })

  afterEach(async () => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
    await prisma.contactMessage.deleteMany({ where: { siteId } })
    await prisma.rateLimit.deleteMany({ where: { key: { in: [`contact:ip:${ip}`, `contact:site:${siteId}`] } } })
  })

  afterAll(async () => {
    await prisma.user.deleteMany({ where: { username: prefix } })
    await prisma.$disconnect()
  })

  it("records missing email configuration as skipped and exposes the admin count", async () => {
    vi.stubEnv("RESEND_API_KEY", "")
    vi.stubEnv("EMAIL_FROM", "")

    const response = await submit(siteId)
    expect(response.status).toBe(200)
    const row = await prisma.contactMessage.findFirstOrThrow({ where: { siteId } })
    expect(row).toMatchObject({ noticeStatus: "skipped", noticeAttempts: 0, noticeSentAt: null, noticeNextAttemptAt: null })
    expect(await countRecentContactNoticeProblems()).toEqual({ failed: 0, skipped: 1 })
  })

  it("persists all three failed attempts and the terminal failed state", async () => {
    vi.stubEnv("RESEND_API_KEY", "integration-test-key")
    vi.stubEnv("EMAIL_FROM", "notices@example.com")
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Resend unavailable")))
    vi.spyOn(console, "error").mockImplementation(() => {})

    expect((await submit(siteId)).status).toBe(200)
    const row = await prisma.contactMessage.findFirstOrThrow({ where: { siteId } })
    expect(row).toMatchObject({ noticeStatus: "failed", noticeAttempts: 1, noticeSentAt: null })
    expect(row.noticeNextAttemptAt).not.toBeNull()

    const secondAttemptAt = row.noticeNextAttemptAt!
    expect(await retryContactNotices(secondAttemptAt)).toEqual({ attempted: 1, sent: 0, failed: 1, skipped: 0 })
    const secondAttempt = await prisma.contactMessage.findUniqueOrThrow({ where: { id: row.id } })
    expect(secondAttempt).toMatchObject({ noticeStatus: "failed", noticeAttempts: 2, noticeSentAt: null })
    expect(secondAttempt.noticeNextAttemptAt!.getTime() - secondAttemptAt.getTime()).toBe(45 * 60 * 1000)

    expect(await retryContactNotices(secondAttempt.noticeNextAttemptAt!)).toEqual({ attempted: 1, sent: 0, failed: 1, skipped: 0 })
    const final = await prisma.contactMessage.findUniqueOrThrow({ where: { id: row.id } })
    expect(final).toMatchObject({ noticeStatus: "failed", noticeAttempts: 3, noticeSentAt: null, noticeNextAttemptAt: null })
    expect(await countRecentContactNoticeProblems()).toEqual({ failed: 1, skipped: 0 })
    expect(await retryContactNotices(new Date(final.createdAt.getTime() + 24 * 60 * 60 * 1000))).toEqual({
      attempted: 0,
      sent: 0,
      failed: 0,
      skipped: 0,
    })
  })
})
