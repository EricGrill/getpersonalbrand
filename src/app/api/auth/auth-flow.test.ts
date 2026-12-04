import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import bcrypt from "bcryptjs"
import { prisma } from "@/lib/prisma"
import { emailConfigured, sendEmail } from "@/lib/email"
import { authenticateCredentials } from "@/lib/auth/credentials"
import { hashToken, RESET_RESPONSE, VERIFICATION_RESPONSE } from "@/lib/auth/tokens"
import { RATE_LIMIT_MESSAGE } from "@/lib/auth/limits"
import { POST as register } from "./register/route"
import { POST as forgot } from "./forgot-password/route"
import { POST as reset } from "./reset-password/route"
import { POST as resend } from "./resend-verification/route"
import { POST as verify } from "./verify-email/route"

vi.mock("@/lib/email", () => ({ emailConfigured: vi.fn(), sendEmail: vi.fn() }))
vi.mock("@/lib/prisma", () => ({ prisma: {
  user: { findMany: vi.fn(), findUnique: vi.fn(), create: vi.fn(), update: vi.fn() },
  passwordResetToken: { create: vi.fn(), updateMany: vi.fn(), findUniqueOrThrow: vi.fn() },
  emailVerificationToken: { create: vi.fn(), updateMany: vi.fn(), findUniqueOrThrow: vi.fn() },
  rateLimit: { aggregate: vi.fn() },
  $queryRaw: vi.fn(),
  $transaction: vi.fn(),
} }))

type TestUser = {
  id: string; email: string; username: string; name: string | null; image: string | null
  passwordHash: string | null; disabledAt: Date | null; emailVerified: Date | null
}
type TestToken = { userId: string; tokenHash: string; expiresAt: Date; usedAt: Date | null }
let users: TestUser[]
let resets: TestToken[]
let verifications: TestToken[]
let counters: Map<string, number>
let transactionQueue: Promise<unknown>

const registered = { email: "Alice@Example.com", username: "alice", name: "Alice", password: "old-password-123" }
const headers = new Headers({ "x-forwarded-for": "192.0.2.1" })

function request(path: string, body: unknown, ip = "192.0.2.1") {
  return new Request(`https://untrusted-host.example/api/auth/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": ip },
    body: JSON.stringify(body),
  })
}

function emailedToken() {
  const mail = vi.mocked(sendEmail).mock.calls.at(-1)![0]
  const url = new URL(mail.text.match(/https?:\/\/\S+/)![0])
  expect(url.origin).toBe("https://app.example.com")
  return url.searchParams.get("token")!
}

beforeEach(() => {
  vi.resetAllMocks()
  vi.useFakeTimers({ toFake: ["Date"] })
  vi.setSystemTime(new Date(Date.UTC(2026, 10, 28, 12, 1)))
  vi.stubEnv("NEXTAUTH_URL", "https://app.example.com")
  vi.mocked(emailConfigured).mockReturnValue(true)
  vi.mocked(sendEmail).mockResolvedValue({ sent: true })
  vi.spyOn(console, "error").mockImplementation(() => {})
  users = []
  resets = []
  verifications = []
  counters = new Map()
  transactionQueue = Promise.resolve()

  vi.mocked(prisma.$queryRaw).mockImplementation((_query, key, windowStart) => {
    const bucket = `${key}:${(windowStart as Date).toISOString()}`
    const count = (counters.get(bucket) ?? 0) + 1
    counters.set(bucket, count)
    return Promise.resolve([{ count }]) as never
  })
  vi.mocked(prisma.rateLimit.aggregate).mockImplementation(({ where }) => {
    const key = where!.key as string
    const cutoff = (where!.windowStart as { gte: Date }).gte
    const count = Array.from(counters.entries()).reduce((total, [bucket, count]) =>
      bucket.startsWith(`${key}:`) && new Date(bucket.slice(key.length + 1)) >= cutoff ? total + count : total, 0)
    return Promise.resolve({ _sum: { count } }) as never
  })
  vi.mocked(prisma.user.findMany).mockImplementation(({ where } = {}) => {
    const filter = where!.email as { in: string[]; mode: string }
    expect(filter.mode).toBe("insensitive")
    return Promise.resolve(users.filter((user) => filter.in.includes(user.email.toLowerCase()))) as never
  })
  vi.mocked(prisma.user.findUnique).mockImplementation(({ where }) => Promise.resolve(
    users.find((user) => where.id ? user.id === where.id : user.username === where.username) ?? null
  ) as never)
  vi.mocked(prisma.user.create).mockImplementation(({ data }) => {
    const user = { id: `user-${users.length + 1}`, email: data.email, username: data.username,
      name: data.name ?? null, image: null, passwordHash: data.passwordHash ?? null,
      disabledAt: null, emailVerified: null }
    users.push(user)
    return Promise.resolve(user) as never
  })
  vi.mocked(prisma.user.update).mockImplementation(({ where, data }) => {
    const user = users.find((user) => user.id === where.id)!
    Object.assign(user, data)
    return Promise.resolve(user) as never
  })
  for (const [model, records] of [
    [prisma.passwordResetToken, () => resets],
    [prisma.emailVerificationToken, () => verifications],
  ] as const) {
    vi.mocked(model.create).mockImplementation(({ data }) => {
      const record = { userId: data.userId!, tokenHash: data.tokenHash, expiresAt: new Date(data.expiresAt), usedAt: null }
      records().push(record)
      return Promise.resolve(record) as never
    })
    vi.mocked(model.updateMany).mockImplementation(({ where, data }) => {
      expect(where).toMatchObject({ usedAt: null, user: { disabledAt: null } })
      const now = (where!.expiresAt as { gt: Date }).gt
      const record = records().find((item) => item.tokenHash === where!.tokenHash && !item.usedAt &&
        item.expiresAt > now && !users.find((user) => user.id === item.userId)?.disabledAt)
      if (!record) return Promise.resolve({ count: 0 }) as never
      record.usedAt = data!.usedAt as Date
      return Promise.resolve({ count: 1 }) as never
    })
    vi.mocked(model.findUniqueOrThrow).mockImplementation(({ where }) => Promise.resolve(
      records().find((item) => item.tokenHash === where.tokenHash)
    ) as never)
  }
  // Model database transaction serialization and rollback without a live database.
  vi.mocked(prisma.$transaction).mockImplementation(((callback: (tx: typeof prisma) => Promise<unknown>) => {
    const run = transactionQueue.then(async () => {
      const snapshot = structuredClone({ users, resets, verifications })
      try { return await callback(prisma) }
      catch (error) {
        users = snapshot.users
        resets = snapshot.resets
        verifications = snapshot.verifications
        throw error
      }
    })
    transactionQueue = run.catch(() => {})
    return run
  }) as unknown as typeof prisma.$transaction)
})

afterEach(() => { vi.unstubAllEnvs(); vi.restoreAllMocks(); vi.useRealTimers() })

async function createAccount() {
  expect((await register(request("register", registered))).status).toBe(200)
  return users[0]
}

describe("registration", () => {
  it.each(["www", "admin", "ab", "-alice", "alice-"])("rejects invalid username %s clearly", async (username) => {
    const response = await register(request("register", { ...registered, username }))
    expect(response.status).toBe(400)
    expect((await response.json()).error).toMatch(/reserved|between 3 and 30|leading or trailing/)
    expect(prisma.user.create).not.toHaveBeenCalled()
  })

  it.each(["short", "123456789", "x".repeat(73), "🙂".repeat(20), null, 1234567890])("rejects unsafe password %j", async (password) => {
    const response = await register(request("register", { ...registered, password }))
    expect(response.status).toBe(400)
    expect((await response.json()).error).toMatch(/Password must/)
  })

  it("normalizes email and username, hashes the password, and creates an empty Site", async () => {
    const response = await register(request("register", { ...registered, email: " Alice@Example.com ", username: " Alice " }))
    expect(response.status).toBe(200)
    expect(users[0]).toMatchObject({ email: "alice@example.com", username: "alice" })
    expect(users[0].passwordHash).not.toBe(registered.password)
    expect(await bcrypt.compare(registered.password, users[0].passwordHash!)).toBe(true)
    expect(prisma.user.create).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({
      site: { create: { content: [], theme: expect.any(Object), published: false } },
    }) }))
    expect(await response.json()).not.toHaveProperty("passwordHash")
    const token = emailedToken()
    expect(verifications[0].tokenHash).toBe(hashToken(token))
    expect(verifications[0].tokenHash).not.toBe(token)
  })

  it("does not send or require verification when email is unconfigured", async () => {
    vi.mocked(emailConfigured).mockReturnValue(false)
    const user = await createAccount()
    expect(sendEmail).not.toHaveBeenCalled()
    expect(prisma.emailVerificationToken.create).not.toHaveBeenCalled()
    await expect(authenticateCredentials(registered, headers)).resolves.toMatchObject({ id: user.id })
  })

  it("preserves successful registration during a delivery outage", async () => {
    vi.mocked(sendEmail).mockRejectedValue(new Error("email unavailable"))
    await createAccount()
    expect(users).toHaveLength(1)
  })

  it("rejects duplicate identities and database uniqueness races", async () => {
    await createAccount()
    expect((await register(request("register", { ...registered, username: "different" }))).status).toBe(400)
    expect((await register(request("register", { ...registered, email: "other@example.com" }))).status).toBe(400)
    vi.mocked(prisma.user.create).mockRejectedValueOnce({ code: "P2002" })
    expect((await register(request("register", { ...registered, email: "new@example.com", username: "new-user" }))).status).toBe(400)
  })

  it("handles malformed JSON and non-string fields as invalid input", async () => {
    const malformed = new Request("https://app.example.com/api/auth/register", { method: "POST", body: "{" })
    expect((await register(malformed)).status).toBe(400)
    expect((await register(request("register", { ...registered, email: {} }))).status).toBe(400)
    expect((await register(request("register", { ...registered, name: {} }))).status).toBe(400)
  })

  it("limits registration independently by normalized email and IP", async () => {
    for (let attempt = 1; attempt <= 5; attempt++) {
      expect((await register(request("register", { ...registered, username: "www" }, `192.0.2.${attempt}`))).status).toBe(400)
    }
    expect((await register(request("register", { ...registered, email: " ALICE@example.com " }, "192.0.2.99"))).status).toBe(429)
    counters.clear()
    for (let attempt = 0; attempt < 10; attempt++) {
      await register(request("register", { ...registered, email: `person${attempt}@example.com`, username: "www" }))
    }
    expect((await register(request("register", { ...registered, email: "last@example.com" }))).status).toBe(429)
  })
})

describe("password recovery", () => {
  it("registers, resets from the emailed link, signs in with the new password, and rejects the old password and reused link", async () => {
    await createAccount()
    expect((await forgot(request("forgot-password", { email: " ALICE@Example.com " }))).status).toBe(200)
    const token = emailedToken()
    expect(token).toMatch(/^[a-f0-9]{64}$/)
    expect(resets[0].tokenHash).toBe(hashToken(token))
    expect(resets[0].tokenHash).not.toBe(token)
    expect(resets[0].expiresAt.getTime() - Date.now()).toBe(3600000)
    const password = "new-password-456"
    expect((await reset(request("reset-password", { token, password }))).status).toBe(200)
    await expect(authenticateCredentials({ email: registered.email, password }, headers)).resolves.toMatchObject({ id: users[0].id })
    await expect(authenticateCredentials(registered, headers)).rejects.toThrow("Invalid email or password")
    expect((await reset(request("reset-password", { token, password: "another-password" }))).status).toBe(400)
    expect(prisma.$transaction).toHaveBeenCalledTimes(2)
    expect(prisma.user.update).toHaveBeenCalledTimes(1)
    expect(prisma.user.update).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ passwordChangedAt: new Date() }),
    }))
  })

  it("rejects expired tokens, including the exact expiry instant", async () => {
    await createAccount()
    await forgot(request("forgot-password", { email: registered.email }))
    const token = emailedToken()
    vi.setSystemTime(resets[0].expiresAt)
    expect((await reset(request("reset-password", { token, password: "new-password-456" }))).status).toBe(400)
    expect(prisma.user.update).not.toHaveBeenCalled()
    expect(resets[0].usedAt).toBeNull()
  })

  it("allows only one concurrent consumption of a reset link", async () => {
    await createAccount()
    await forgot(request("forgot-password", { email: registered.email }))
    const token = emailedToken()
    const responses = await Promise.all([
      reset(request("reset-password", { token, password: "new-password-one" })),
      reset(request("reset-password", { token, password: "new-password-two" })),
    ])
    expect(responses.map((response) => response.status).sort()).toEqual([200, 400])
    expect(prisma.user.update).toHaveBeenCalledTimes(1)
  })

  it("rolls back token consumption if the password update fails", async () => {
    await createAccount()
    await forgot(request("forgot-password", { email: registered.email }))
    const token = emailedToken()
    vi.mocked(prisma.user.update).mockRejectedValueOnce(new Error("write failed"))
    expect((await reset(request("reset-password", { token, password: "new-password-456" }))).status).toBe(503)
    expect(resets[0].usedAt).toBeNull()
    expect((await reset(request("reset-password", { token, password: "new-password-456" }))).status).toBe(200)
  })

  it("returns identical responses for existing, missing, disabled accounts and email failures", async () => {
    await createAccount()
    const known = await forgot(request("forgot-password", { email: registered.email }))
    const missing = await forgot(request("forgot-password", { email: "missing@example.com" }))
    vi.mocked(sendEmail).mockRejectedValueOnce(new Error("delivery failed"))
    const failed = await forgot(request("forgot-password", { email: registered.email }))
    users[0].disabledAt = new Date()
    const disabled = await forgot(request("forgot-password", { email: registered.email }))
    for (const response of [known, missing, failed, disabled]) {
      expect(response.status).toBe(200)
      expect(await response.json()).toEqual({ message: RESET_RESPONSE })
    }
    expect(resets).toHaveLength(2)
  })

  it("skips all reset email work when unconfigured and rate-limits repeated requests", async () => {
    vi.mocked(emailConfigured).mockReturnValue(false)
    for (let index = 0; index < 3; index++) {
      expect((await forgot(request("forgot-password", { email: registered.email }))).status).toBe(200)
    }
    expect((await forgot(request("forgot-password", { email: registered.email }))).status).toBe(429)
    expect(prisma.user.findUnique).not.toHaveBeenCalled()
    expect(sendEmail).not.toHaveBeenCalled()
  })

  it("rejects malformed tokens and short passwords without consuming tokens", async () => {
    expect((await reset(request("reset-password", { token: "wrong", password: "long-password" }))).status).toBe(400)
    expect((await reset(request("reset-password", { token: "a".repeat(64), password: "short" }))).status).toBe(400)
    expect(prisma.$transaction).not.toHaveBeenCalled()
  })

  it("does not reset a disabled account with an already-issued link", async () => {
    await createAccount()
    await forgot(request("forgot-password", { email: registered.email }))
    const token = emailedToken()
    users[0].disabledAt = new Date()
    expect((await reset(request("reset-password", { token, password: "new-password-456" }))).status).toBe(400)
  })
})

describe("email verification", () => {
  it("verifies the emailed token once and records emailVerified", async () => {
    await createAccount()
    const token = emailedToken()
    expect((await verify(request("verify-email", { token }))).status).toBe(200)
    expect(users[0].emailVerified).toBeInstanceOf(Date)
    expect((await verify(request("verify-email", { token }))).status).toBe(400)
  })

  it("rejects expired, unknown and malformed verification links", async () => {
    await createAccount()
    const token = emailedToken()
    verifications[0].expiresAt = new Date(0)
    for (const candidate of [token, "b".repeat(64), "bad"]) {
      expect((await verify(request("verify-email", { token: candidate }))).status).toBe(400)
    }
    expect(users[0].emailVerified).toBeNull()
  })

  it("resends to unverified users but does not expose missing or verified accounts", async () => {
    await createAccount()
    vi.mocked(sendEmail).mockClear()
    const unverified = await resend(request("resend-verification", { email: registered.email }))
    expect(sendEmail).toHaveBeenCalledTimes(1)
    const missing = await resend(request("resend-verification", { email: "missing@example.com" }))
    users[0].emailVerified = new Date()
    const verified = await resend(request("resend-verification", { email: registered.email }))
    for (const response of [unverified, missing, verified]) {
      expect(response.status).toBe(200)
      expect(await response.json()).toEqual({ message: VERIFICATION_RESPONSE })
    }
    expect(sendEmail).toHaveBeenCalledTimes(1)
  })

  it("skips resend when unconfigured and limits repeated requests", async () => {
    vi.mocked(emailConfigured).mockReturnValue(false)
    for (let index = 0; index < 3; index++) await resend(request("resend-verification", { email: registered.email }))
    expect((await resend(request("resend-verification", { email: registered.email }))).status).toBe(429)
    expect(sendEmail).not.toHaveBeenCalled()
    expect(prisma.user.findUnique).not.toHaveBeenCalled()
  })
})

describe("login limits and account eligibility", () => {
  it("refuses the sixth login attempt for a normalized email even from another IP", async () => {
    const credentials = { email: "missing@example.com", password: "wrong-password" }
    for (let index = 0; index < 5; index++) {
      await expect(authenticateCredentials(credentials, headers)).rejects.toThrow("Invalid email or password")
    }
    await expect(authenticateCredentials({ ...credentials, email: " MISSING@Example.com " }, new Headers({ "x-real-ip": "192.0.2.2" })))
      .rejects.toThrow(RATE_LIMIT_MESSAGE)
    expect(prisma.user.findMany).toHaveBeenCalledTimes(5)
    expect(Array.from(counters.keys()).join(" ")).not.toContain(credentials.email)
  })

  it("also limits IPs across different emails and allows attempts after the rolling window", async () => {
    vi.spyOn(bcrypt, "compare").mockImplementation(async () => false)
    for (let index = 0; index < 30; index++) {
      await expect(authenticateCredentials({ email: `person${index}@example.com`, password: "wrong-password" }, headers)).rejects.toThrow("Invalid email or password")
    }
    await expect(authenticateCredentials({ email: "fresh@example.com", password: "wrong-password" }, headers)).rejects.toThrow(RATE_LIMIT_MESSAGE)
    vi.setSystemTime(new Date(Date.UTC(2026, 10, 28, 12, 16, 1)))
    await expect(authenticateCredentials({ email: "fresh@example.com", password: "wrong-password" }, headers)).rejects.toThrow("Invalid email or password")
  })

  it("blocks a sixth email attempt across a UTC quarter-hour boundary", async () => {
    vi.spyOn(bcrypt, "compare").mockImplementation(async () => false)
    vi.setSystemTime(new Date("2026-11-28T12:14:59Z"))
    for (let attempt = 0; attempt < 5; attempt++) {
      await expect(authenticateCredentials(registered, headers)).rejects.toThrow("Invalid email or password")
    }
    vi.setSystemTime(new Date("2026-11-28T12:15:01Z"))
    await expect(authenticateCredentials(registered, headers)).rejects.toThrow(RATE_LIMIT_MESSAGE)
  })

  it("supports legacy mixed-case emails and long passwords without allowing duplicate registration", async () => {
    await createAccount()
    users[0].email = "Alice@Example.com"
    const legacyPassword = "x".repeat(80)
    users[0].passwordHash = await bcrypt.hash(legacyPassword, 4)
    await expect(authenticateCredentials({ email: "alice@example.com", password: legacyPassword }, headers)).resolves.toMatchObject({ id: users[0].id })
    expect((await register(request("register", { ...registered, username: "other-user" }))).status).toBe(400)
    await forgot(request("forgot-password", { email: "alice@example.com" }))
    expect(resets).toHaveLength(1)
    expect(vi.mocked(sendEmail).mock.calls.at(-1)![0].to).toBe("Alice@Example.com")
  })

  it.each(["a_b@example.com", "a%b@example.com"])("treats wildcard-like characters literally in %s", async (email) => {
    await createAccount()
    users[0].email = "axb@example.com"
    await expect(authenticateCredentials({ ...registered, email }, headers)).rejects.toThrow("Invalid email or password")
    expect(prisma.user.findMany).toHaveBeenLastCalledWith({
      where: { email: { in: [email], mode: "insensitive" } }, take: 2,
    })
    const response = await forgot(request("forgot-password", { email }))
    expect(await response.json()).toEqual({ message: RESET_RESPONSE })
    expect(resets).toHaveLength(0)
  })

  it("refuses to select an arbitrary account when legacy emails differ only by case", async () => {
    await createAccount()
    users.push({ ...users[0], id: "legacy-duplicate", email: "Alice@Example.com", username: "other-alice" })
    await expect(authenticateCredentials(registered, headers)).rejects.toThrow("Multiple accounts")
    expect((await register(request("register", { ...registered, username: "new-alice" }))).status).toBe(400)
    const response = await forgot(request("forgot-password", { email: registered.email }))
    expect(await response.json()).toEqual({ message: RESET_RESPONSE })
    expect(resets).toHaveLength(0)
  })

  it("refuses disabled users even with the correct password", async () => {
    await createAccount()
    users[0].disabledAt = new Date()
    await expect(authenticateCredentials(registered, headers)).rejects.toThrow("Invalid email or password")
  })

  it("fails closed when the rate-limit database is unavailable", async () => {
    vi.mocked(prisma.$queryRaw).mockRejectedValue(new Error("database unavailable"))
    await expect(authenticateCredentials(registered, headers)).rejects.toThrow("database unavailable")
    expect((await register(request("register", registered))).status).toBe(500)
    expect((await forgot(request("forgot-password", { email: registered.email }))).status).toBe(503)
    expect(prisma.user.findUnique).not.toHaveBeenCalled()
  })
})
