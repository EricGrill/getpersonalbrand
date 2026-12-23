import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { emailConfigured, sendEmail } from "./email"
import { retryContactNotices } from "./contact"

type NoticeRow = {
  id: string
  name: string
  email: string
  message: string
  ownerEmail: string
  noticeStatus: "sent" | "failed" | "skipped"
  noticeAttempts: number
  noticeSentAt: Date | null
  noticeNextAttemptAt: Date | null
}

type UpdateWhere = {
  id: string
  noticeStatus?: string
  noticeAttempts?: number
  noticeNextAttemptAt?: Date | null
}

const db = vi.hoisted(() => ({ messages: [] as NoticeRow[] }))

vi.mock("./prisma", () => ({
  prisma: {
    contactMessage: {
      findMany: vi.fn(async ({ where }: {
        where: {
          noticeStatus: string
          noticeAttempts: { gt: number; lt: number }
          noticeNextAttemptAt: { lte: Date }
        }
      }) => db.messages
        .filter((row) =>
          row.noticeStatus === where.noticeStatus &&
          row.noticeAttempts > where.noticeAttempts.gt &&
          row.noticeAttempts < where.noticeAttempts.lt &&
          row.noticeNextAttemptAt !== null &&
          row.noticeNextAttemptAt <= where.noticeNextAttemptAt.lte
        )
        .sort((a, b) => a.noticeNextAttemptAt!.getTime() - b.noticeNextAttemptAt!.getTime())
        .map((row) => ({
          id: row.id,
          name: row.name,
          email: row.email,
          message: row.message,
          noticeAttempts: row.noticeAttempts,
          noticeNextAttemptAt: row.noticeNextAttemptAt,
          site: { user: { email: row.ownerEmail } },
        }))),
      updateMany: vi.fn(async ({ where, data }: { where: UpdateWhere; data: Partial<NoticeRow> }) => {
        const hits = db.messages.filter((row) =>
          row.id === where.id &&
          (where.noticeStatus === undefined || row.noticeStatus === where.noticeStatus) &&
          (where.noticeAttempts === undefined || row.noticeAttempts === where.noticeAttempts) &&
          (where.noticeNextAttemptAt === undefined ||
            row.noticeNextAttemptAt?.getTime() === where.noticeNextAttemptAt?.getTime())
        )
        hits.forEach((row) => Object.assign(row, data))
        return { count: hits.length }
      }),
    },
  },
}))

vi.mock("./email", () => ({
  emailConfigured: vi.fn(() => true),
  sendEmail: vi.fn(async () => ({ sent: true })),
}))

const sendEmailMock = vi.mocked(sendEmail)
const emailConfiguredMock = vi.mocked(emailConfigured)

function addNotice(overrides: Partial<NoticeRow> = {}): NoticeRow {
  const row: NoticeRow = {
    id: "message-1",
    name: "Ada",
    email: "ada@example.org",
    message: "Hello",
    ownerEmail: "owner@example.com",
    noticeStatus: "failed",
    noticeAttempts: 1,
    noticeSentAt: null,
    noticeNextAttemptAt: new Date("2026-12-23T10:30:00Z"),
    ...overrides,
  }
  db.messages.push(row)
  return row
}

beforeEach(() => {
  vi.clearAllMocks()
  sendEmailMock.mockReset().mockResolvedValue({ sent: true })
  emailConfiguredMock.mockReset().mockReturnValue(true)
  vi.useFakeTimers({ toFake: ["Date"] })
  vi.setSystemTime(new Date("2026-12-23T10:15:00Z"))
  vi.stubEnv("NEXTAUTH_URL", "https://getpersonalbrand.com")
  db.messages = []
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllEnvs()
})

describe("retryContactNotices", () => {
  it("retries after 15 and 60 minutes, then leaves a terminal failure", async () => {
    const row = addNotice()
    const error = vi.spyOn(console, "error").mockImplementation(() => {})
    sendEmailMock.mockRejectedValueOnce(new Error("HTTP 500")).mockRejectedValueOnce(new Error("HTTP 503"))

    expect(await retryContactNotices()).toEqual({ attempted: 0, sent: 0, failed: 0, skipped: 0 })
    expect(sendEmailMock).not.toHaveBeenCalled()

    vi.setSystemTime(new Date("2026-12-23T10:30:00Z"))
    expect(await retryContactNotices()).toEqual({ attempted: 1, sent: 0, failed: 1, skipped: 0 })
    expect(row).toMatchObject({
      noticeStatus: "failed",
      noticeAttempts: 2,
      noticeNextAttemptAt: new Date("2026-12-23T11:15:00Z"),
    })

    await retryContactNotices(new Date("2026-12-23T10:45:00Z"))
    expect(sendEmailMock).toHaveBeenCalledTimes(1)

    vi.setSystemTime(new Date("2026-12-23T11:15:00Z"))
    expect(await retryContactNotices()).toEqual({ attempted: 1, sent: 0, failed: 1, skipped: 0 })
    expect(row).toMatchObject({ noticeStatus: "failed", noticeAttempts: 3, noticeNextAttemptAt: null })

    await retryContactNotices(new Date("2026-12-23T12:30:00Z"))
    expect(sendEmailMock).toHaveBeenCalledTimes(2)
    expect(JSON.stringify(error.mock.calls)).not.toContain("ada@example.org")
    expect(JSON.stringify(error.mock.calls)).not.toContain("Hello")
  })

  it("records a successful retry and stops selecting the message", async () => {
    const row = addNotice()
    vi.setSystemTime(new Date("2026-12-23T10:30:00Z"))

    expect(await retryContactNotices()).toEqual({ attempted: 1, sent: 1, failed: 0, skipped: 0 })
    expect(sendEmailMock).toHaveBeenCalledTimes(1)
    expect(sendEmailMock.mock.calls[0][0]).toMatchObject({
      to: "owner@example.com",
      reply_to: "ada@example.org",
      text: expect.stringContaining("https://getpersonalbrand.com/messages"),
    })
    expect(row).toMatchObject({
      noticeStatus: "sent",
      noticeAttempts: 2,
      noticeSentAt: new Date("2026-12-23T10:30:00Z"),
      noticeNextAttemptAt: null,
    })

    expect(await retryContactNotices()).toEqual({ attempted: 0, sent: 0, failed: 0, skipped: 0 })
    expect(sendEmailMock).toHaveBeenCalledTimes(1)
  })

  it("marks a due retry skipped immediately when email is not configured", async () => {
    const row = addNotice()
    emailConfiguredMock.mockReturnValue(false)
    vi.setSystemTime(new Date("2026-12-23T10:30:00Z"))

    expect(await retryContactNotices()).toEqual({ attempted: 1, sent: 0, failed: 0, skipped: 1 })
    expect(sendEmailMock).not.toHaveBeenCalled()
    expect(row).toMatchObject({ noticeStatus: "skipped", noticeAttempts: 0, noticeNextAttemptAt: null })
  })

  it("does not send a due notice that another cron run already claimed", async () => {
    addNotice()
    const { prisma } = await import("./prisma")
    vi.mocked(prisma.contactMessage.updateMany).mockResolvedValueOnce({ count: 0 })
    vi.setSystemTime(new Date("2026-12-23T10:30:00Z"))

    expect(await retryContactNotices()).toEqual({ attempted: 0, sent: 0, failed: 0, skipped: 0 })
    expect(sendEmailMock).not.toHaveBeenCalled()
  })
})
