import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import type { CredentialsConfig } from "next-auth/providers/credentials"
import { authenticateCredentials } from "./credentials"
import type { AdapterUser } from "next-auth/adapters"
import { prisma } from "@/lib/prisma"
import { authAdapter, usernameFromEmail } from "./adapter"
import { validateUsername } from "@/lib/usernames"

vi.mock("./credentials", () => ({ authenticateCredentials: vi.fn() }))
vi.mock("@/lib/prisma", () => ({ prisma: { user: { create: vi.fn(), findUnique: vi.fn(), findMany: vi.fn() }, account: { findUnique: vi.fn(), create: vi.fn() } } }))

const profile = { email: "Alice.Example@Example.com", name: "Alice", image: "https://example.com/avatar.png", emailVerified: null }

beforeEach(() => { vi.resetAllMocks() })
afterEach(() => { vi.unstubAllEnvs() })

describe("Google adapter", () => {
  it.each(["www@example.com", "admin@example.com", "a@example.com", "+._@example.com", "-alice-@example.com", `${"a".repeat(90)}@example.com`])(
    "derives a valid non-reserved username from %s", (email) => {
      expect(validateUsername(usernameFromEmail(email)).ok).toBe(true)
    },
  )

  it("simulates a first Google sign-in with a unique username and empty Site", async () => {
    const used = new Set(["aliceexample"])
    vi.mocked(prisma.user.create).mockImplementation(({ data }) => {
      if (used.has(data.username)) throw { code: "P2002", meta: { target: ["username"] } }
      used.add(data.username)
      return Promise.resolve({ ...data, id: "google-user" }) as never
    })
    const adapter = authAdapter()
    const user = await adapter.createUser!(profile as AdapterUser)
    expect(user.email).toBe("alice.example@example.com")
    expect(user.username).toMatch(/^aliceexample-[a-f0-9]{8}$/)
    expect(validateUsername(user.username).ok).toBe(true)
    expect(used.size).toBe(2)
    expect(prisma.user.create).toHaveBeenLastCalledWith({ data: {
      ...profile, email: "alice.example@example.com", emailVerified: expect.any(Date), username: user.username,
      site: { create: { content: [], theme: {}, published: false } },
    } })
    expect(adapter.getUserByEmail).toBeTypeOf("function")
  })

  it("does not retry email collisions or database failures", async () => {
    const error = { code: "P2002", meta: { target: ["email"] } }
    vi.mocked(prisma.user.create).mockRejectedValue(error)
    await expect(authAdapter().createUser!(profile as AdapterUser)).rejects.toBe(error)
    expect(prisma.user.create).toHaveBeenCalledTimes(1)
  })

  it("looks up legacy mixed-case email through the adapter without selecting ambiguous accounts", async () => {
    const user = { id: "legacy-user", email: "Alice@Example.com", username: "alice" }
    vi.mocked(prisma.user.findMany).mockResolvedValue([user] as never)
    await expect(authAdapter().getUserByEmail!(" alice@example.com ")).resolves.toMatchObject(user)
    expect(prisma.user.findMany).toHaveBeenCalledWith({
      where: { email: { in: ["alice@example.com"], mode: "insensitive" } }, take: 2,
    })
    vi.mocked(prisma.user.findMany).mockResolvedValue([user, { ...user, id: "duplicate" }] as never)
    await expect(authAdapter().getUserByEmail!("alice@example.com")).rejects.toThrow("Multiple accounts")
  })

  it("bounds retries for username collisions", async () => {
    vi.mocked(prisma.user.create).mockRejectedValue({ code: "P2002", meta: { target: ["username"] } })
    await expect(authAdapter().createUser!(profile as AdapterUser)).rejects.toThrow("Unable to allocate a username")
    expect(prisma.user.create).toHaveBeenCalledTimes(5)
  })
})

describe("NextAuth configuration", () => {
  it("passes credential request headers to the IP limiter", async () => {
    const { authOptions } = await import("../auth")
    const provider = authOptions.providers.find((entry) => entry.id === "credentials")!
    const configured = provider.options as CredentialsConfig
    const credentials = { email: "alice@example.com", password: "password-123" }
    await configured.authorize(credentials, {
      headers: { "x-vercel-forwarded-for": "192.0.2.1", "x-forwarded-for": ["192.0.2.2", "192.0.2.3"] },
    })
    expect(authenticateCredentials).toHaveBeenCalledWith(credentials, expect.any(Headers))
    const headers = vi.mocked(authenticateCredentials).mock.calls[0][1]
    expect(headers.get("x-vercel-forwarded-for")).toBe("192.0.2.1")
    expect(headers.get("x-forwarded-for")).toBe("192.0.2.2,192.0.2.3")
  })

  it("keeps Google absent without both variables and sends new users to onboarding", async () => {
    vi.stubEnv("GOOGLE_CLIENT_ID", "")
    vi.stubEnv("GOOGLE_CLIENT_SECRET", "")
    vi.resetModules()
    const { authOptions } = await import("../auth")
    expect(authOptions.providers.map((provider) => provider.id)).toEqual(["credentials"])
    expect(authOptions.pages?.newUser).toBe("/onboarding")
    expect(authOptions.session?.strategy).toBe("jwt")
  })

  it("enables Google only with both variables", async () => {
    vi.stubEnv("GOOGLE_CLIENT_ID", "test-client")
    vi.stubEnv("GOOGLE_CLIENT_SECRET", "test-secret")
    vi.resetModules()
    const { authOptions } = await import("../auth")
    expect(authOptions.providers.map((provider) => provider.id)).toContain("google")
  })

  it("keeps Google absent when only its client ID is configured", async () => {
    vi.stubEnv("GOOGLE_CLIENT_ID", "test-client")
    vi.stubEnv("GOOGLE_CLIENT_SECRET", "")
    vi.resetModules()
    const { authOptions } = await import("../auth")
    expect(authOptions.providers.map((provider) => provider.id)).toEqual(["credentials"])
  })

  it("retains unexpected lookup errors for NextAuth diagnostics", async () => {
    const { authOptions } = await import("../auth")
    vi.mocked(prisma.user.findUnique).mockResolvedValue(null)
    const error = new Error("database unavailable")
    vi.mocked(prisma.user.findMany).mockRejectedValue(error)
    const params = { user: { id: "google-user", email: "alice@example.com", username: "alice" }, account: null }
    await expect(authOptions.callbacks!.signIn!(params)).rejects.toBe(error)
  })

  describe("Google sign-in", () => {
    const google = (emailVerified: boolean) => ({
      user: { id: "google-id", email: "alice@example.com", username: "" },
      account: { type: "oauth" as const, provider: "google", providerAccountId: "google-id", access_token: "secret" },
      profile: { email_verified: emailVerified } as never,
    })
    const signIn = async (params: ReturnType<typeof google>) =>
      (await import("../auth")).authOptions.callbacks!.signIn!(params as never)
    const existing = (emailVerified: Date | null) =>
      vi.mocked(prisma.user.findMany).mockResolvedValue([{ id: "password-user", emailVerified }] as never)

    it("rejects an email Google has not verified", async () => {
      existing(new Date())
      expect(await signIn(google(false))).toBe(false)
      expect(prisma.account.create).not.toHaveBeenCalled()
    })

    it("lets a new verified email through without linking", async () => {
      vi.mocked(prisma.user.findMany).mockResolvedValue([])
      expect(await signIn(google(true))).toBe(true)
      expect(prisma.account.create).not.toHaveBeenCalled()
    })

    it("links a verified password account without storing Google tokens", async () => {
      existing(new Date())
      expect(await signIn(google(true))).toBe(true)
      expect(prisma.account.create).toHaveBeenCalledWith({
        data: { userId: "password-user", type: "oauth", provider: "google", providerAccountId: "google-id" },
      })
    })

    it("never links an unverified password account, which a stranger may have made", async () => {
      existing(null)
      expect(await signIn(google(true))).toBe("/login?error=EmailNotVerified")
      expect(prisma.account.create).not.toHaveBeenCalled()
    })

    it("does not link twice", async () => {
      existing(new Date())
      vi.mocked(prisma.account.findUnique).mockResolvedValue({ id: "link" } as never)
      expect(await signIn(google(true))).toBe(true)
      expect(prisma.account.create).not.toHaveBeenCalled()
    })
  })

  it("rereads the username from the database on a session update", async () => {
    const { authOptions } = await import("../auth")
    vi.mocked(prisma.user.findUnique).mockResolvedValue({ username: "chosen" } as never)
    const token = await authOptions.callbacks!.jwt!({
      token: { id: "u1", username: "guess" }, trigger: "update", session: { username: "forged" },
    } as never)
    expect(token.username).toBe("chosen")
  })

  it("blocks disabled OAuth accounts before sign-in", async () => {
    const { authOptions } = await import("../auth")
    vi.mocked(prisma.user.findUnique).mockResolvedValue({ disabledAt: new Date() } as never)
    const params = { user: { id: "google-user", email: "Alice@Example.com", username: "alice" }, account: null }
    expect(await authOptions.callbacks!.signIn!(params)).toBe(false)
    expect(prisma.user.findUnique).toHaveBeenCalledWith({ where: { id: "google-user" } })
    vi.mocked(prisma.user.findUnique).mockResolvedValue(null)
    vi.mocked(prisma.user.findMany).mockResolvedValue([])
    expect(await authOptions.callbacks!.signIn!(params)).toBe(true)
  })
})
