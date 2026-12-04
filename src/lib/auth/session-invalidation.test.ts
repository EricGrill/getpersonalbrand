import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { getServerSession } from "next-auth"
import type { JWT } from "next-auth/jwt"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { POST as save } from "@/app/api/sites/save/route"
import AppLayout from "@/app/(app)/layout"

vi.mock("next-auth", () => ({ getServerSession: vi.fn() }))
vi.mock("next/navigation", () => ({
  redirect: vi.fn((path: string) => { throw new Error(`redirect:${path}`) }),
}))
vi.mock("@/components/dashboard/DashboardNav", () => ({ DashboardNav: vi.fn() }))
vi.mock("@/lib/rate-limit", () => ({ rateLimit: vi.fn() }))
vi.mock("@/lib/prisma", () => ({ prisma: {
  user: { findUnique: vi.fn() },
  site: { findUnique: vi.fn(), update: vi.fn() },
} }))

let token: JWT
let currentUser: { disabledAt: Date | null; passwordChangedAt: Date | null }

beforeEach(() => {
  vi.resetAllMocks()
  vi.useFakeTimers()
  vi.setSystemTime(new Date("2026-12-04T12:00:00.000Z"))
  token = { id: "user-1", username: "alice", iat: Math.floor(Date.now() / 1000) }
  currentUser = { disabledAt: null, passwordChangedAt: null }
  vi.mocked(prisma.user.findUnique).mockImplementation(() => Promise.resolve(currentUser) as never)
  vi.mocked(getServerSession).mockImplementation(async () => {
    token = await authOptions.callbacks!.jwt!({ token } as never)
    return authOptions.callbacks!.session!({
      token,
      session: { user: {}, expires: "2099-01-01" },
    } as never)
  })
})

afterEach(() => {
  vi.useRealTimers()
})

describe("existing session invalidation", () => {
  it("returns 401 from site save and redirects the app after its owner is disabled", async () => {
    const activeSession = await getServerSession(authOptions)
    expect(activeSession?.user.id).toBe("user-1")

    currentUser.disabledAt = new Date()
    vi.advanceTimersByTime(60_001)

    const response = await save(new Request("http://localhost/api/sites/save", { method: "POST", body: "{}" }))
    expect(response.status).toBe(401)
    await expect(AppLayout({ children: null })).rejects.toThrow("redirect:/login")
  })

  it("rejects a session issued before the password changed", async () => {
    expect((await getServerSession(authOptions))?.user.id).toBe("user-1")

    currentUser.passwordChangedAt = new Date(Date.now() + 1000)
    vi.advanceTimersByTime(60_001)

    const response = await save(new Request("http://localhost/api/sites/save", { method: "POST", body: "{}" }))
    expect(response.status).toBe(401)
  })

  it("caches active checks for one minute and permits sign-in after a password reset", async () => {
    currentUser.passwordChangedAt = new Date()
    token = await authOptions.callbacks!.jwt!({
      token: { iat: Math.floor(Date.now() / 1000) },
      user: { id: "user-1", username: "alice" },
    } as never)
    expect(token.id).toBe("user-1")
    expect(token.passwordChangedAt).toBe(Date.now())

    currentUser.disabledAt = new Date()
    expect((await getServerSession(authOptions))?.user.id).toBe("user-1")
    expect(prisma.user.findUnique).toHaveBeenCalledTimes(1)

    vi.advanceTimersByTime(60_001)
    expect((await getServerSession(authOptions))?.user.id).toBeUndefined()
  })
})
