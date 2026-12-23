import { beforeEach, describe, expect, it, vi } from "vitest"
import { emailConfigured, sendEmail } from "@/lib/email"
import { prisma } from "@/lib/prisma"
import { POST } from "./route"

vi.mock("@/lib/email", () => ({
  emailConfigured: vi.fn(() => true),
  sendEmail: vi.fn(async () => ({ sent: true })),
}))
vi.mock("@/lib/prisma", () => ({
  prisma: {
    $queryRaw: vi.fn(async () => [{ count: 1 }]),
  },
}))

beforeEach(() => {
  vi.resetAllMocks()
  vi.mocked(emailConfigured).mockReturnValue(true)
  vi.mocked(sendEmail).mockResolvedValue({ sent: true })
  vi.mocked(prisma.$queryRaw).mockResolvedValue([{ count: 1 }] as never)
  vi.stubEnv("ADMIN_EMAILS", "eric@example.com")
  vi.stubEnv("RESEND_API_KEY", "re_test")
  vi.stubEnv("EMAIL_FROM", "noreply@getpersonalbrand.com")
})

function post(body: unknown) {
  return POST(new Request("http://localhost/api/support", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  }))
}

describe("POST /api/support", () => {
  it("emails the support inbox and accepts the message", async () => {
    const response = await post({
      name: "Ada",
      email: "ada@example.com",
      message: "Please export my data",
      website: "",
    })
    expect(response.status).toBe(200)
    expect(sendEmail).toHaveBeenCalledWith(expect.objectContaining({
      to: "eric@example.com",
      subject: "GetPersonalBrand support request",
    }))
  })

  it("drops a filled honeypot without sending mail", async () => {
    const response = await post({
      name: "Bot",
      email: "bot@example.com",
      message: "spam",
      website: "http://spam.test",
    })
    expect(response.status).toBe(200)
    expect(sendEmail).not.toHaveBeenCalled()
  })
})
