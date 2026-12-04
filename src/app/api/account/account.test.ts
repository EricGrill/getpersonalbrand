import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"
import bcrypt from "bcryptjs"
import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { decode, encode } from "next-auth/jwt"
import { DomainError, releaseDomain } from "@/lib/domains"
import { prisma } from "@/lib/prisma"
import { deleteAllUploads, UploadError } from "@/lib/uploads"
import { sessionCookieName } from "./session-cookie"
import { PATCH as updateProfile } from "./profile/route"
import { POST as changePassword } from "./password/route"
import { POST as changeUsername } from "./username/route"
import { GET as exportData } from "./export/route"
import { DELETE as deleteAccount } from "./route"

vi.mock("next-auth", () => ({ getServerSession: vi.fn() }))
vi.mock("@/lib/auth", () => ({ authOptions: {} }))
vi.mock("@vercel/blob", () => ({ put: vi.fn(), del: vi.fn() }))
vi.mock("@/lib/vercel-domains", () => ({
  domainsConfigured: () => false,
  removeProjectDomain: vi.fn(),
  addProjectDomain: vi.fn(),
}))
vi.mock("@/lib/domains", () => {
  class MockDomainError extends Error {
    status: number
    constructor(message: string, status = 400) {
      super(message)
      this.name = "DomainError"
      this.status = status
    }
  }
  return { releaseDomain: vi.fn(), DomainError: MockDomainError }
})
vi.mock("@/lib/uploads", () => {
  class MockUploadError extends Error {
    status: number
    constructor(_code: string, message: string, status: number) {
      super(message)
      this.name = "UploadError"
      this.status = status
    }
  }
  return { deleteAllUploads: vi.fn(), UploadError: MockUploadError }
})
vi.mock("next-auth/jwt", async () => {
  const actual = await vi.importActual<typeof import("next-auth/jwt")>("next-auth/jwt")
  return {
    ...actual,
    encode: vi.fn((params: Parameters<typeof actual.encode>[0]) => actual.encode(params)),
  }
})
vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: { findUnique: vi.fn(), update: vi.fn(), delete: vi.fn() },
    rateLimit: { findFirst: vi.fn(), create: vi.fn(), delete: vi.fn(), deleteMany: vi.fn() },
    $executeRaw: vi.fn(),
    $transaction: vi.fn(),
  },
}))

const previousEnv = {
  secret: process.env.NEXTAUTH_SECRET,
  auth: process.env.AUTH_SECRET,
  url: process.env.NEXTAUTH_URL,
  vercel: process.env.VERCEL,
}
const currentPassword = "current-password"
let passwordHash = ""

beforeAll(async () => {
  process.env.NEXTAUTH_SECRET = "test-secret-test-secret-test-secret"
  delete process.env.AUTH_SECRET
  delete process.env.NEXTAUTH_URL
  delete process.env.VERCEL
  passwordHash = await bcrypt.hash(currentPassword, 4)
})

afterAll(() => {
  restoreEnv("NEXTAUTH_SECRET", previousEnv.secret)
  restoreEnv("AUTH_SECRET", previousEnv.auth)
  restoreEnv("NEXTAUTH_URL", previousEnv.url)
  restoreEnv("VERCEL", previousEnv.vercel)
})

function restoreEnv(name: string, value: string | undefined) {
  if (value === undefined) delete process.env[name]
  else process.env[name] = value
}

async function cookie(username = "ada", name = "Ada Lovelace") {
  const jwt = await encode({
    token: { id: "user-1", sub: "user-1", username, name, email: "ada@example.com" },
    secret: process.env.NEXTAUTH_SECRET!,
  })
  return `${sessionCookieName()}=${jwt}`
}

function call(url: string, method: string, body: unknown, sessionCookie?: string) {
  return new NextRequest(url, {
    method,
    headers: {
      "content-type": "application/json",
      ...(sessionCookie ? { cookie: sessionCookie } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
}

async function sessionClaims(response: Response) {
  const value = (response as NextResponse).cookies.get(sessionCookieName())?.value
  expect(value).toBeTruthy()
  return decode({ token: value, secret: process.env.NEXTAUTH_SECRET! })
}

beforeEach(async () => {
  vi.resetAllMocks()
  const actual = await vi.importActual<typeof import("next-auth/jwt")>("next-auth/jwt")
  vi.mocked(encode).mockImplementation((params) => actual.encode(params))
  vi.mocked(getServerSession).mockResolvedValue({ user: { id: "user-1", username: "ada" } } as never)
  vi.mocked(prisma.$transaction).mockImplementation((fn) => {
    if (typeof fn !== "function") return Promise.reject(new Error("expected a transaction callback"))
    return fn(prisma as never) as never
  })
  vi.mocked(prisma.$executeRaw).mockResolvedValue(0 as never)
  vi.mocked(prisma.rateLimit.findFirst).mockResolvedValue(null as never)
  vi.mocked(prisma.rateLimit.create).mockResolvedValue({} as never)
  vi.mocked(prisma.rateLimit.delete).mockResolvedValue({} as never)
  vi.mocked(prisma.rateLimit.deleteMany).mockResolvedValue({ count: 0 } as never)
  vi.mocked(prisma.user.update).mockResolvedValue({} as never)
  vi.mocked(prisma.user.delete).mockResolvedValue({} as never)
  vi.mocked(deleteAllUploads).mockResolvedValue({ deleted: 1 })
  vi.mocked(releaseDomain).mockResolvedValue(undefined)
})

describe("display name", () => {
  it("saves a trimmed name and puts it in the session", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValue({ id: "user-1", name: "Ada" } as never)
    const response = await updateProfile(call("http://localhost/api/account/profile", "PATCH", { name: "  Grace Hopper " }, await cookie()))
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ name: "Grace Hopper" })
    expect(prisma.user.update).toHaveBeenCalledWith({ where: { id: "user-1" }, data: { name: "Grace Hopper" } })
    expect((await sessionClaims(response))?.name).toBe("Grace Hopper")
  })

  it("clears a blank name", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValue({ id: "user-1", name: "Ada" } as never)
    const response = await updateProfile(call("http://localhost/api/account/profile", "PATCH", { name: "   " }, await cookie()))
    expect(await response.json()).toEqual({ name: null })
    expect(prisma.user.update).toHaveBeenCalledWith({ where: { id: "user-1" }, data: { name: null } })
    expect((await sessionClaims(response))?.name).toBeUndefined()
  })

  it.each([
    [{ name: 12 }, "Enter a valid name."],
    [{ name: "a".repeat(101) }, "Name must be at most 100 characters."],
    [{ name: "Ada\nHopper" }, "Enter a valid name."],
  ])("rejects %j", async (body, message) => {
    vi.mocked(prisma.user.findUnique).mockResolvedValue({ id: "user-1", name: "Ada" } as never)
    const response = await updateProfile(call("http://localhost/api/account/profile", "PATCH", body, await cookie()))
    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ error: message })
    expect(prisma.user.update).not.toHaveBeenCalled()
  })

  it("changes nothing when the session cookie cannot be refreshed", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValue({ id: "user-1", name: "Ada" } as never)
    const response = await updateProfile(call("http://localhost/api/account/profile", "PATCH", { name: "Grace" }))
    expect(response.status).toBe(401)
    expect(prisma.user.update).not.toHaveBeenCalled()
  })

  it("rolls the name back when the new session cookie cannot be written", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValue({ id: "user-1", name: "Ada" } as never)
    const session = await cookie()
    vi.mocked(encode).mockRejectedValueOnce(new Error("encode failed"))
    const response = await updateProfile(call("http://localhost/api/account/profile", "PATCH", { name: "Grace" }, session))
    expect(response.status).toBe(500)
    expect(prisma.user.update).toHaveBeenNthCalledWith(1, { where: { id: "user-1" }, data: { name: "Grace" } })
    expect(prisma.user.update).toHaveBeenNthCalledWith(2, { where: { id: "user-1" }, data: { name: "Ada" } })
  })
})

describe("password", () => {
  const user = () => vi.mocked(prisma.user.findUnique).mockResolvedValue({ id: "user-1", passwordHash } as never)

  it("rejects the wrong current password without saving a new hash", async () => {
    user()
    const response = await changePassword(call("http://localhost/api/account/password", "POST", {
      currentPassword: "wrong-password",
      newPassword: "replacement-password",
    }))
    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ error: "Current password is incorrect." })
    expect(prisma.user.update).not.toHaveBeenCalled()
  })

  it("rejects a new password that fails the registration rules", async () => {
    user()
    const response = await changePassword(call("http://localhost/api/account/password", "POST", {
      currentPassword,
      newPassword: "short",
    }))
    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ error: "Password must be at least 10 characters." })
    expect(prisma.user.update).not.toHaveBeenCalled()
  })

  it("rejects a missing current password", async () => {
    user()
    const response = await changePassword(call("http://localhost/api/account/password", "POST", { newPassword: "replacement-password" }))
    expect(response.status).toBe(400)
    expect(prisma.user.update).not.toHaveBeenCalled()
  })

  it("hides password changes for accounts without a password", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValue({ id: "user-1", passwordHash: null } as never)
    const response = await changePassword(call("http://localhost/api/account/password", "POST", {
      currentPassword,
      newPassword: "replacement-password",
    }))
    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ error: "This account does not have a password." })
    expect(prisma.user.update).not.toHaveBeenCalled()
  })

  it("stores a new hash when the current password matches", async () => {
    user()
    const response = await changePassword(call("http://localhost/api/account/password", "POST", {
      currentPassword,
      newPassword: "replacement-password",
    }))
    expect(response.status).toBe(200)
    const saved = vi.mocked(prisma.user.update).mock.calls[0][0].data.passwordHash as string
    expect(saved).not.toBe("replacement-password")
    expect(await bcrypt.compare("replacement-password", saved)).toBe(true)
    expect(await bcrypt.compare(currentPassword, saved)).toBe(false)
  })
})

describe("username", () => {
  function currentUser() {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce({ id: "user-1", username: "ada" } as never)
  }

  it("leaves the account unchanged when the username is the same", async () => {
    currentUser()
    const response = await changeUsername(call("http://localhost/api/account/username", "POST", { username: "Ada" }))
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ username: "ada" })
    expect(prisma.$transaction).not.toHaveBeenCalled()
    expect(prisma.user.update).not.toHaveBeenCalled()
  })

  it("rejects a reserved username", async () => {
    currentUser()
    const response = await changeUsername(call("http://localhost/api/account/username", "POST", { username: "admin" }))
    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ error: "This username is reserved." })
    expect(prisma.user.update).not.toHaveBeenCalled()
    expect(prisma.rateLimit.create).not.toHaveBeenCalled()
  })

  it("rejects a username someone else already has", async () => {
    currentUser()
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce({ id: "other-user" } as never)
    const response = await changeUsername(call("http://localhost/api/account/username", "POST", { username: "grace" }, await cookie()))
    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ error: "Username already taken" })
    expect(prisma.user.update).not.toHaveBeenCalled()
    expect(prisma.rateLimit.create).not.toHaveBeenCalled()
  })

  it("allows one change per 30 days", async () => {
    currentUser()
    vi.mocked(prisma.rateLimit.findFirst).mockResolvedValue({
      key: "account:username:user-1",
      windowStart: new Date("2026-12-01T00:00:00.000Z"),
      count: 1,
    } as never)
    const response = await changeUsername(call("http://localhost/api/account/username", "POST", { username: "grace" }, await cookie()))
    expect(response.status).toBe(429)
    const body = await response.json()
    expect(body.error).toContain("once every 30 days")
    expect(body.error).toContain("2026-12-31")
    expect(prisma.user.update).not.toHaveBeenCalled()
  })

  it("saves the username and refreshes the session cookie", async () => {
    currentUser()
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(null)
    const response = await changeUsername(call("http://localhost/api/account/username", "POST", { username: "Grace" }, await cookie()))
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ username: "grace" })
    expect(prisma.user.update).toHaveBeenCalledWith({ where: { id: "user-1" }, data: { username: "grace" } })
    expect(prisma.rateLimit.create).toHaveBeenCalledWith({
      data: { key: "account:username:user-1", windowStart: expect.any(Date), count: 1 },
    })
    const claims = await sessionClaims(response)
    expect(claims?.username).toBe("grace")
    expect(claims?.name).toBe("Ada Lovelace")
    expect(response.headers.get("Cache-Control")).toBe("no-store")
  })

  it("does not keep a username the session cookie could not store", async () => {
    currentUser()
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(null)
    const session = await cookie()
    vi.mocked(encode).mockRejectedValueOnce(new Error("encode failed"))
    const response = await changeUsername(call("http://localhost/api/account/username", "POST", { username: "grace" }, session))
    expect(response.status).toBe(500)
    expect(prisma.user.update).toHaveBeenNthCalledWith(1, { where: { id: "user-1" }, data: { username: "grace" } })
    expect(prisma.user.update).toHaveBeenNthCalledWith(2, { where: { id: "user-1" }, data: { username: "ada" } })
    expect(prisma.rateLimit.delete).toHaveBeenCalled()
  })
})

describe("export", () => {
  it("requires a signed-in user", async () => {
    vi.mocked(getServerSession).mockResolvedValue(null)
    expect((await exportData()).status).toBe(401)
    expect(prisma.user.findUnique).not.toHaveBeenCalled()
  })

  it("downloads profile, site content, domains and messages without the password hash", async () => {
    const createdAt = new Date("2026-01-02T03:04:05.000Z")
    const secretHash = "$2b$12$should-not-leak"
    vi.mocked(prisma.user.findUnique).mockResolvedValue({
      id: "user-1",
      email: "ada@example.com",
      name: "Ada",
      username: "ada",
      image: null,
      emailVerified: createdAt,
      createdAt,
      updatedAt: createdAt,
      passwordHash: secretHash,
      site: {
        id: "site-1",
        content: [{ type: "hero", headline: "Hello" }],
        theme: { template: "modern" },
        published: true,
        publishedContent: [{ type: "hero", headline: "Live" }],
        publishedTheme: { template: "modern" },
        publishedAt: createdAt,
        domains: [{ id: "domain-1", domain: "ada.example", status: "verified", verifiedAt: createdAt, createdAt }],
        contactMessages: [{ id: "message-1", name: "Grace", email: "grace@example.com", message: "Hi", createdAt, readAt: null }],
      },
    } as never)
    const response = await exportData()
    expect(response.headers.get("Content-Disposition")).toBe('attachment; filename="getpersonalbrand-data.json"')
    expect(response.headers.get("Cache-Control")).toBe("no-store")
    const body = await response.json()
    const serialized = JSON.stringify(body)
    expect(serialized).not.toContain("passwordHash")
    expect(serialized).not.toContain(secretHash)
    expect(body.profile).toMatchObject({ id: "user-1", email: "ada@example.com", username: "ada" })
    expect(body.site.content).toEqual([{ type: "hero", headline: "Hello" }])
    expect(body.domains).toEqual([{ id: "domain-1", domain: "ada.example", status: "verified", verifiedAt: createdAt.toISOString(), createdAt: createdAt.toISOString() }])
    expect(body.messages).toEqual([{ id: "message-1", name: "Grace", email: "grace@example.com", message: "Hi", createdAt: createdAt.toISOString(), readAt: null }])
  })
})

describe("delete account", () => {
  function passwordUser() {
    vi.mocked(prisma.user.findUnique).mockResolvedValue({
      id: "user-1",
      username: "ada",
      passwordHash,
      site: { domains: [{ id: "domain-1" }, { id: "domain-2" }] },
    } as never)
  }

  it("changes nothing when the username confirmation is missing or wrong", async () => {
    passwordUser()
    const response = await deleteAccount(call("http://localhost/api/account", "DELETE", { username: "grace", password: currentPassword }))
    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ error: "Type your username to confirm account deletion." })
    expect(releaseDomain).not.toHaveBeenCalled()
    expect(deleteAllUploads).not.toHaveBeenCalled()
    expect(prisma.user.delete).not.toHaveBeenCalled()
  })

  it("changes nothing when the current password is wrong or missing", async () => {
    passwordUser()
    const wrong = await deleteAccount(call("http://localhost/api/account", "DELETE", { username: "ada", password: "wrong-password" }))
    expect(wrong.status).toBe(400)
    expect(await wrong.json()).toEqual({ error: "Current password is incorrect." })
    const missing = await deleteAccount(call("http://localhost/api/account", "DELETE", { username: "ada" }))
    expect(missing.status).toBe(400)
    expect(releaseDomain).not.toHaveBeenCalled()
    expect(deleteAllUploads).not.toHaveBeenCalled()
    expect(prisma.user.delete).not.toHaveBeenCalled()
  })

  it("releases every domain and deletes uploads before deleting the user", async () => {
    passwordUser()
    const events: string[] = []
    vi.mocked(releaseDomain).mockImplementation((async () => { events.push("release") }) as never)
    vi.mocked(deleteAllUploads).mockImplementation((async () => { events.push("uploads"); return { deleted: 2 } }) as never)
    vi.mocked(prisma.user.delete).mockImplementation((async () => { events.push("delete") }) as never)
    const response = await deleteAccount(call("http://localhost/api/account", "DELETE", {
      username: "Ada",
      password: currentPassword,
      userId: "attacker",
    }))
    expect(response.status).toBe(200)
    expect(events).toEqual(["release", "release", "uploads", "delete"])
    expect(releaseDomain).toHaveBeenNthCalledWith(1, "domain-1", "user-1")
    expect(releaseDomain).toHaveBeenNthCalledWith(2, "domain-2", "user-1")
    expect(deleteAllUploads).toHaveBeenCalledWith("user-1")
    expect(prisma.user.delete).toHaveBeenCalledWith({ where: { id: "user-1" } })
    expect((response as NextResponse).cookies.get(sessionCookieName())?.value).toBe("")
  })

  it("stops before the user delete when domain cleanup fails", async () => {
    passwordUser()
    vi.mocked(releaseDomain).mockRejectedValueOnce(new DomainError("Vercel is down", 502))
    const response = await deleteAccount(call("http://localhost/api/account", "DELETE", { username: "ada", password: currentPassword }))
    expect(response.status).toBe(502)
    expect(await response.json()).toEqual({ error: "Vercel is down" })
    expect(deleteAllUploads).not.toHaveBeenCalled()
    expect(prisma.user.delete).not.toHaveBeenCalled()
  })

  it("stops before the user delete when upload cleanup fails", async () => {
    passwordUser()
    vi.mocked(deleteAllUploads).mockRejectedValueOnce(new UploadError("NOT_CONFIGURED", "Blob storage is not configured.", 503))
    const response = await deleteAccount(call("http://localhost/api/account", "DELETE", { username: "ada", password: currentPassword }))
    expect(response.status).toBe(503)
    expect(await response.json()).toEqual({ error: "Blob storage is not configured." })
    expect(releaseDomain).toHaveBeenCalledTimes(2)
    expect(prisma.user.delete).not.toHaveBeenCalled()
  })

  it("deletes a Google-only account without asking for a password", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValue({
      id: "user-1",
      username: "ada",
      passwordHash: null,
      site: { domains: [] },
    } as never)
    const response = await deleteAccount(call("http://localhost/api/account", "DELETE", { username: "ada" }))
    expect(response.status).toBe(200)
    expect(releaseDomain).not.toHaveBeenCalled()
    expect(deleteAllUploads).toHaveBeenCalledWith("user-1")
    expect(prisma.user.delete).toHaveBeenCalledWith({ where: { id: "user-1" } })
  })
})

describe("authorization", () => {
  it("rejects signed-out requests before changing anything", async () => {
    vi.mocked(getServerSession).mockResolvedValue(null)
    expect((await updateProfile(call("http://localhost/api/account/profile", "PATCH", { name: "Grace" }))).status).toBe(401)
    expect((await changePassword(call("http://localhost/api/account/password", "POST", { currentPassword, newPassword: "replacement-password" }))).status).toBe(401)
    expect((await changeUsername(call("http://localhost/api/account/username", "POST", { username: "grace" }))).status).toBe(401)
    expect((await deleteAccount(call("http://localhost/api/account", "DELETE", { username: "ada", password: currentPassword }))).status).toBe(401)
    expect(prisma.user.findUnique).not.toHaveBeenCalled()
    expect(prisma.user.update).not.toHaveBeenCalled()
    expect(prisma.user.delete).not.toHaveBeenCalled()
    expect(releaseDomain).not.toHaveBeenCalled()
    expect(deleteAllUploads).not.toHaveBeenCalled()
  })
})
