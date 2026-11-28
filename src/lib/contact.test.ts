import { afterEach, describe, expect, it, vi } from "vitest"
import { sendEmail } from "./email"
import { buildContactNotice, CONTACT_NOTICE_SUBJECT, honeypotFilled, publishedContentShowsForm } from "./contact"

vi.mock("./prisma", () => ({ prisma: {} }))

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

describe("contact helpers", () => {
  it("forwards the visitor address as Resend reply_to through the shared sendEmail (fetch mocked)", async () => {
    vi.stubEnv("RESEND_API_KEY", "test-key")
    vi.stubEnv("EMAIL_FROM", "notices@example.com")
    const fetchMock = vi.fn().mockResolvedValue({ ok: true })
    vi.stubGlobal("fetch", fetchMock)

    await sendEmail(buildContactNotice({
      ownerEmail: "owner@example.com",
      name: "Ada",
      email: "ada@example.org",
      message: "Hi there",
    }))

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const body = JSON.parse(fetchMock.mock.calls[0][1].body)
    expect(body).toMatchObject({
      from: "notices@example.com",
      to: "owner@example.com",
      reply_to: "ada@example.org",
      subject: CONTACT_NOTICE_SUBJECT,
    })
    expect(body.text).toContain("Hi there")
    expect(body.html).toBeUndefined()
  })

  it("detects a filled honeypot", () => {
    expect(honeypotFilled({ website: "" })).toBe(false)
    expect(honeypotFilled({ website: "   " })).toBe(false)
    expect(honeypotFilled({})).toBe(false)
    expect(honeypotFilled({ website: "x" })).toBe(true)
    expect(honeypotFilled({ website: 1 })).toBe(true)
  })

  it("requires a contact block with showForm exactly true", () => {
    expect(publishedContentShowsForm([{ type: "contact", data: { showForm: true } }])).toBe(true)
    expect(publishedContentShowsForm([{ type: "contact", data: { showForm: "true" } }])).toBe(false)
    expect(publishedContentShowsForm([{ type: "about", data: { showForm: true } }])).toBe(false)
    expect(publishedContentShowsForm({ blocks: [] })).toBe(false)
    expect(publishedContentShowsForm(null)).toBe(false)
  })
})
