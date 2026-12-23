import { beforeEach, describe, expect, it, vi } from "vitest"
import { getServerSession } from "next-auth"
import { GET as LIST } from "./route"
import { GET as UNREAD } from "./unread-count/route"
import { DELETE, PATCH } from "./[id]/route"

type Row = { id: string; siteId: string; name: string; email: string; message: string; createdAt: Date; readAt: Date | null; noticeStatus: "sent" | "failed" | "skipped" | null }

const db = vi.hoisted(() => ({
  siteOwners: new Map<string, string>(),
  messages: [] as Row[],
}))

type Where = { id?: string; readAt?: null; site?: { userId: string } }

function matches(row: Row, where: Where) {
  if (where.id !== undefined && row.id !== where.id) return false
  if (where.readAt === null && row.readAt !== null) return false
  if (where.site && db.siteOwners.get(row.siteId) !== where.site.userId) return false
  return true
}

vi.mock("next-auth", () => ({ getServerSession: vi.fn() }))
vi.mock("@/lib/auth", () => ({ authOptions: {} }))
vi.mock("@/lib/prisma", () => ({
  prisma: {
    contactMessage: {
      findMany: vi.fn(async ({ where }: { where: Where }) =>
        db.messages
          .filter((row) => matches(row, where))
          .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
          .map((row) => ({ id: row.id, name: row.name, email: row.email, message: row.message, createdAt: row.createdAt, readAt: row.readAt, noticeStatus: row.noticeStatus }))),
      count: vi.fn(async ({ where }: { where: Where }) => db.messages.filter((row) => matches(row, where)).length),
      updateMany: vi.fn(async ({ where, data }: { where: Where; data: { readAt: Date | null } }) => {
        const hits = db.messages.filter((row) => matches(row, where))
        hits.forEach((row) => { row.readAt = data.readAt })
        return { count: hits.length }
      }),
      deleteMany: vi.fn(async ({ where }: { where: Where }) => {
        const before = db.messages.length
        db.messages = db.messages.filter((row) => !matches(row, where))
        return { count: before - db.messages.length }
      }),
    },
  },
}))

const sessionMock = vi.mocked(getServerSession)
const as = (userId: string | null) =>
  sessionMock.mockResolvedValue(userId ? { user: { id: userId, username: userId }, expires: "2027-01-01" } : null)

const ctx = (id: string) => ({ params: Promise.resolve({ id }) })
const patch = (id: string, body: unknown) =>
  PATCH(new Request(`http://localhost/api/messages/${id}`, {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  }), ctx(id))
const del = (id: string) => DELETE(new Request(`http://localhost/api/messages/${id}`, { method: "DELETE" }), ctx(id))

beforeEach(() => {
  vi.clearAllMocks()
  sessionMock.mockReset()
  db.siteOwners = new Map([["site-a", "user-a"], ["site-b", "user-b"]])
  db.messages = [
    { id: "m1", siteId: "site-a", name: "Old", email: "old@example.org", message: "first", createdAt: new Date("2026-11-01T00:00:00Z"), readAt: null, noticeStatus: "failed" },
    { id: "m2", siteId: "site-a", name: "New", email: "new@example.org", message: "second", createdAt: new Date("2026-11-20T00:00:00Z"), readAt: null, noticeStatus: "sent" },
    { id: "m3", siteId: "site-b", name: "Other", email: "other@example.org", message: "for b", createdAt: new Date("2026-11-25T00:00:00Z"), readAt: null, noticeStatus: null },
  ]
})

describe("/api/messages", () => {
  it("requires a session for every action", async () => {
    as(null)
    expect((await LIST()).status).toBe(401)
    expect((await UNREAD()).status).toBe(401)
    expect((await patch("m1", { read: true })).status).toBe(401)
    expect((await del("m1")).status).toBe(401)
    expect(db.messages).toHaveLength(3)
  })

  it("lists only the owner's messages, newest first, with the unread count", async () => {
    as("user-a")
    const response = await LIST()
    expect(response.status).toBe(200)
    const body = await response.json()
    expect(body.messages.map((m: { id: string }) => m.id)).toEqual(["m2", "m1"])
    expect(body.messages.map((m: { noticeStatus: string }) => m.noticeStatus)).toEqual(["sent", "failed"])
    expect(body.unread).toBe(2)
    expect(JSON.stringify(body)).not.toContain("for b")
  })

  it("lets the owner mark read and unread, updating the unread count", async () => {
    as("user-a")
    expect((await patch("m1", { read: true })).status).toBe(200)
    expect(db.messages.find((m) => m.id === "m1")!.readAt).toBeInstanceOf(Date)
    expect(await (await UNREAD()).json()).toEqual({ unread: 1 })
    expect((await patch("m1", { read: false })).status).toBe(200)
    expect(db.messages.find((m) => m.id === "m1")!.readAt).toBeNull()
  })

  it("lets the owner delete a message", async () => {
    as("user-a")
    expect((await del("m2")).status).toBe(200)
    expect(db.messages.map((m) => m.id)).toEqual(["m1", "m3"])
    expect((await del("m2")).status).toBe(404)
  })

  it("returns 404 when another user reads or deletes someone else's message", async () => {
    as("user-b")
    const read = await patch("m1", { read: true })
    expect(read.status).toBe(404)
    expect(db.messages.find((m) => m.id === "m1")!.readAt).toBeNull()

    const removed = await del("m1")
    expect(removed.status).toBe(404)
    expect(db.messages.map((m) => m.id)).toContain("m1")

    // Same response as a message that does not exist, so ids cannot be probed.
    const missing = await del("nope")
    expect(await removed.clone().json()).toEqual(await missing.json())
  })

  it("rejects malformed updates", async () => {
    as("user-a")
    expect((await patch("m1", { read: "yes" })).status).toBe(400)
    expect((await patch("m1", { read: true, siteId: "site-b" })).status).toBe(400)
    expect(db.messages.find((m) => m.id === "m1")!.readAt).toBeNull()
  })
})
