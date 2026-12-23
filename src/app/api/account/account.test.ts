import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"
import bcrypt from "bcryptjs"
import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { decode, encode } from "next-auth/jwt"
import { revalidatePath } from "next/cache"
import { releaseDomain } from "@/lib/domains"
import { prisma } from "@/lib/prisma"
import { revalidatePublicSite } from "@/lib/public-site"
import { deleteAllUploads, UploadError } from "@/lib/uploads"
import { createBlock, DEFAULT_THEME } from "@/types/blocks"
import { sessionCookieName } from "./session-cookie"
import { POST as changePassword } from "./password/route"
import { POST as changeUsername } from "./username/route"
import { GET as exportSite } from "./export/route"
import { POST as importSite } from "./import/route"
import { DELETE as deleteAccount } from "./route"

vi.mock("next-auth", () => ({ getServerSession: vi.fn() }))
vi.mock("@/lib/auth", () => ({ authOptions: {} }))
vi.mock("next/cache", () => ({ revalidatePath: vi.fn(), revalidateTag: vi.fn() }))
vi.mock("@/lib/public-site", () => ({ revalidatePublicSite: vi.fn() }))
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
  return { deleteAllUploads: vi.fn(), UploadError: MockUploadError, uploadUserImage: vi.fn() }
})
vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: { findUnique: vi.fn(), update: vi.fn(), delete: vi.fn() },
    site: { findUnique: vi.fn(), update: vi.fn() },
    upload: { findMany: vi.fn() },
    rateLimit: { findFirst: vi.fn(), create: vi.fn(), delete: vi.fn(), deleteMany: vi.fn() },
    $executeRaw: vi.fn(),
    $transaction: vi.fn(),
  },
}))

const previousEnv = {
  secret: process.env.NEXTAUTH_SECRET,
  auth: process.env.AUTH_SECRET,
  url: process.env.NEXTAUTH_URL,
}
const currentPassword = "current-password"
let passwordHash = ""
const hero = createBlock("hero")

beforeAll(async () => {
  process.env.NEXTAUTH_SECRET = "test-secret-test-secret-test-secret"
  delete process.env.AUTH_SECRET
  delete process.env.NEXTAUTH_URL
  passwordHash = await bcrypt.hash(currentPassword, 4)
})

afterAll(() => {
  restoreEnv("NEXTAUTH_SECRET", previousEnv.secret)
  restoreEnv("AUTH_SECRET", previousEnv.auth)
  restoreEnv("NEXTAUTH_URL", previousEnv.url)
})

function restoreEnv(name: string, value: string | undefined) {
  if (value === undefined) delete process.env[name]
  else process.env[name] = value
}

async function cookie(username = "ada") {
  const jwt = await encode({
    token: { id: "user-1", sub: "user-1", username, name: "Ada", email: "ada@example.com" },
    secret: process.env.NEXTAUTH_SECRET!,
  })
  return `${sessionCookieName()}=${jwt}`
}

function call(url: string, method: string, body?: unknown, sessionCookie?: string) {
  return new NextRequest(url, {
    method,
    headers: {
      "content-type": "application/json",
      ...(sessionCookie ? { cookie: sessionCookie } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
}

beforeEach(() => {
  vi.resetAllMocks()
  vi.mocked(getServerSession).mockResolvedValue({ user: { id: "user-1", username: "ada" } } as never)
  vi.mocked(prisma.$transaction).mockImplementation(async (fn: unknown) => {
    if (typeof fn === "function") return (fn as (tx: typeof prisma) => unknown)(prisma)
    return fn
  })
})

describe("DELETE /api/account", () => {
  const owner = {
    id: "user-1",
    username: "ada",
    passwordHash: "",
    site: { domains: [{ id: "dom-1", domain: "ada.example.com" }] },
  }

  beforeEach(() => {
    owner.passwordHash = passwordHash
    vi.mocked(prisma.user.findUnique).mockResolvedValue(owner as never)
    vi.mocked(releaseDomain).mockResolvedValue(undefined)
    vi.mocked(deleteAllUploads).mockResolvedValue({ deleted: 1 })
    vi.mocked(prisma.user.delete).mockResolvedValue(owner as never)
  })

  it("refuses deletion without the username confirmation", async () => {
    const response = await deleteAccount(call("http://localhost/api/account", "DELETE", { username: "other", password: currentPassword }))
    expect(response.status).toBe(400)
    expect(prisma.user.delete).not.toHaveBeenCalled()
  })

  it("deletes the account, releases domains, removes files, and clears the public cache", async () => {
    const response = await deleteAccount(call(
      "http://localhost/api/account",
      "DELETE",
      { username: "ada", password: currentPassword },
      await cookie(),
    ))
    expect(response.status).toBe(200)
    expect(releaseDomain).toHaveBeenCalledWith("dom-1", "user-1")
    expect(deleteAllUploads).toHaveBeenCalledWith("user-1")
    expect(prisma.user.delete).toHaveBeenCalledWith({ where: { id: "user-1" } })
    expect(revalidatePublicSite).toHaveBeenCalledWith("ada", ["ada.example.com"])
    expect(revalidatePath).toHaveBeenCalledWith("/s/ada")
    expect((response as NextResponse).cookies.get(sessionCookieName())?.value).toBe("")
  })

  it("does not delete the user when uploaded files cannot be removed", async () => {
    vi.mocked(deleteAllUploads).mockRejectedValue(new UploadError("FORBIDDEN", "store down", 502))
    const response = await deleteAccount(call("http://localhost/api/account", "DELETE", { username: "ada", password: currentPassword }))
    expect(response.status).toBe(502)
    expect(prisma.user.delete).not.toHaveBeenCalled()
  })
})

describe("POST /api/account/password", () => {
  it("updates the password after checking the current one", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValue({ id: "user-1", passwordHash } as never)
    vi.mocked(prisma.user.update).mockResolvedValue({} as never)
    const response = await changePassword(call("http://localhost/api/account/password", "POST", {
      currentPassword,
      newPassword: "a-new-password",
    }))
    expect(response.status).toBe(200)
    expect(prisma.user.update).toHaveBeenCalled()
  })
})

describe("POST /api/account/username", () => {
  it("changes the username, refreshes the session, and drops the old public cache", async () => {
    vi.mocked(prisma.user.findUnique)
      .mockResolvedValueOnce({ id: "user-1", username: "ada" } as never)
      .mockResolvedValueOnce({ id: "user-1", username: "ada" } as never)
    vi.mocked(prisma.rateLimit.findFirst).mockResolvedValue(null)
    vi.mocked(prisma.user.update).mockResolvedValue({} as never)
    vi.mocked(prisma.site.findUnique).mockResolvedValue({ domains: [{ domain: "ada.example.com" }] } as never)

    const response = await changeUsername(call(
      "http://localhost/api/account/username",
      "POST",
      { username: "ada-lovelace" },
      await cookie(),
    ))
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ username: "ada-lovelace" })
    expect(revalidatePublicSite).toHaveBeenCalledWith("ada", ["ada.example.com"])
    expect(revalidatePublicSite).toHaveBeenCalledWith("ada-lovelace", ["ada.example.com"])
    const token = await decode({
      token: (response as NextResponse).cookies.get(sessionCookieName())?.value,
      secret: process.env.NEXTAUTH_SECRET!,
    })
    expect(token?.username).toBe("ada-lovelace")
  })
})

describe("GET /api/account/export", () => {
  it("returns a zip download of the signed-in user's site", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValue({
      id: "user-1",
      username: "ada",
      name: "Ada",
      site: { content: [hero], theme: DEFAULT_THEME, published: false, publishedContent: null, publishedTheme: null, contactMessages: [] },
    } as never)
    vi.mocked(prisma.upload.findMany).mockResolvedValue([])
    const response = await exportSite()
    expect(response.status).toBe(200)
    expect(response.headers.get("content-type")).toBe("application/zip")
    expect(response.headers.get("content-disposition")).toContain("getpersonalbrand-site.zip")
    const bytes = Buffer.from(await response.arrayBuffer())
    expect(bytes.subarray(0, 2).toString()).toBe("PK")
  })
})

describe("POST /api/account/import", () => {
  it("rejects an unauthenticated import", async () => {
    vi.mocked(getServerSession).mockResolvedValue(null)
    const response = await importSite(new NextRequest("http://localhost/api/account/import", { method: "POST", body: Buffer.from("PK") }))
    expect(response.status).toBe(401)
  })
})
