import { createRequire } from "node:module"
import { dirname, join } from "node:path"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { getServerSession } from "next-auth"
import { prisma } from "@/lib/prisma"
import { currentAdmin } from "@/lib/admin"
import { authAdapter } from "./adapter"
import { authOptions } from "../auth"

// Exercise the installed NextAuth v4 account-linking path, not a reimplementation.
// This private entry point is intentionally confined to these readiness tests.
const require = createRequire(import.meta.url)
const { default: handleLogin } = require(join(dirname(require.resolve("next-auth")), "core/lib/callback-handler.js"))

vi.mock("next-auth", () => ({ getServerSession: vi.fn() }))
vi.mock("@/lib/prisma", () => ({ prisma: {
  user: { findUnique: vi.fn(), findMany: vi.fn(), create: vi.fn(), update: vi.fn() },
  account: { findUnique: vi.fn(), create: vi.fn() },
} }))

const owner = {
  id: "local-owner", username: "original-path", email: "owner@example.test",
  name: "Owner", image: null, emailVerified: new Date("2026-01-01"), disabledAt: null,
}
const account = { type: "oauth", provider: "clerk-test-only", providerAccountId: "synthetic-subject" } as const
const profile = { id: "synthetic-subject", email: "owner@example.test", name: "Provider name", image: null }

function callback(sessionToken?: string) {
  return handleLogin({
    sessionToken, profile, account,
    options: {
      adapter: authAdapter(),
      provider: { id: account.provider, allowDangerousEmailAccountLinking: false },
      session: { strategy: "jwt" },
      jwt: { decode: async () => ({ sub: "other-local-user" }) },
      events: {},
    },
  })
}

beforeEach(() => {
  vi.resetAllMocks()
  vi.mocked(prisma.user.findMany).mockResolvedValue([])
  vi.mocked(prisma.account.findUnique).mockResolvedValue(null)
})
afterEach(() => { vi.unstubAllEnvs() })

describe("local identity boundaries for a future Clerk provider", () => {
  it("keeps the linked local id and path username when the provider profile changes", async () => {
    vi.mocked(prisma.account.findUnique).mockResolvedValue({ user: owner } as never)
    const result = await callback()
    expect(result.user).toEqual(owner)
    expect(prisma.account.findUnique).toHaveBeenCalledWith({
      where: { provider_providerAccountId: {
        provider: account.provider, providerAccountId: account.providerAccountId,
      } }, include: { user: true },
    })
    const token = await authOptions.callbacks!.jwt!({ token: { id: "", username: "" }, user: result.user, account })
    const session = await authOptions.callbacks!.session!({
      session: { user: { id: "", username: "" }, expires: "2099-01-01" }, token,
    } as Parameters<NonNullable<NonNullable<typeof authOptions.callbacks>["session"]>>[0])
    expect(session.user).toMatchObject({ id: owner.id, username: owner.username })
    expect(prisma.user.create).not.toHaveBeenCalled()
    expect(prisma.user.update).not.toHaveBeenCalled()
    expect(prisma.account.create).not.toHaveBeenCalled()
  })

  it("does not attach an unauthenticated matching-email callback to an existing owner", async () => {
    vi.mocked(prisma.user.findMany).mockResolvedValue([owner] as never)
    await expect(callback()).rejects.toThrow("Another account already exists")
    expect(prisma.user.create).not.toHaveBeenCalled()
    expect(prisma.account.create).not.toHaveBeenCalled()
  })

  it("refuses case-variant duplicate local emails instead of picking an owner", async () => {
    vi.mocked(prisma.user.findMany).mockResolvedValue([owner, {
      ...owner, id: "duplicate-owner", email: "Owner@Example.Test",
    }] as never)
    await expect(callback()).rejects.toThrow("Multiple accounts")
    expect(prisma.user.create).not.toHaveBeenCalled()
    expect(prisma.account.create).not.toHaveBeenCalled()
  })

  it("cannot move an already linked subject to another signed-in user", async () => {
    vi.mocked(prisma.account.findUnique).mockResolvedValue({ user: owner } as never)
    vi.mocked(prisma.user.findUnique).mockResolvedValue({ ...owner, id: "other-local-user" } as never)
    await expect(callback("synthetic-session")).rejects.toThrow("already associated with another user")
    expect(prisma.account.create).not.toHaveBeenCalled()
    expect(prisma.user.update).not.toHaveBeenCalled()
  })

  it("rejects a disabled mapped user at the sign-in callback", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValue({ ...owner, disabledAt: new Date() } as never)
    await expect(authOptions.callbacks!.signIn!({ user: owner, account })).resolves.toBe(false)
  })
})

describe("admin authorization remains local and server-side", () => {
  it("ignores an allowlisted email in the session when the stored owner is not allowlisted", async () => {
    vi.stubEnv("ADMIN_EMAILS", "reviewer@example.test")
    vi.mocked(getServerSession).mockResolvedValue({
      user: { id: owner.id, username: owner.username, email: "reviewer@example.test", role: "admin" },
      expires: "2099-01-01",
    })
    vi.mocked(prisma.user.findUnique).mockResolvedValue(owner as never)
    await expect(currentAdmin()).resolves.toBeNull()
    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { id: owner.id }, select: { id: true, email: true, emailVerified: true, disabledAt: true },
    })
  })

  it.each([
    { emailVerified: null, disabledAt: null },
    { emailVerified: new Date(), disabledAt: new Date() },
  ])("rejects an allowlisted local account with unsafe state %j", async (state) => {
    vi.stubEnv("ADMIN_EMAILS", owner.email)
    vi.mocked(getServerSession).mockResolvedValue({ user: owner, expires: "2099-01-01" })
    vi.mocked(prisma.user.findUnique).mockResolvedValue({ ...owner, ...state } as never)
    await expect(currentAdmin()).resolves.toBeNull()
  })
})
