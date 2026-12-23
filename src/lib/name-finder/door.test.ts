import { beforeEach, describe, expect, it, vi } from "vitest"

const { prismaMock, rateLimitMock } = vi.hoisted(() => ({
  prismaMock: {
    nameFinderDoorEvent: { create: vi.fn(), findMany: vi.fn() },
  },
  rateLimitMock: vi.fn(),
}))

vi.mock("../prisma", () => ({ prisma: prismaMock }))
vi.mock("../rate-limit", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../rate-limit")>()),
  rateLimit: rateLimitMock,
}))

import {
  carriedDomain,
  doorVisitorHash,
  handleDoorEvent,
  openComDomain,
  registerHref,
  summarizeDoorEvents,
} from "./door"

const BROWSER_UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15"

const own = {
  host: "gpb.test",
  origin: "https://gpb.test",
  "sec-fetch-site": "same-origin",
  "content-type": "application/json",
  "user-agent": BROWSER_UA,
  "x-forwarded-for": "192.0.2.1",
}

function post(body: unknown, headers: Record<string, string> = own) {
  return new Request("https://gpb.test/api/names/door", {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  })
}

beforeEach(() => {
  prismaMock.nameFinderDoorEvent.create.mockReset().mockResolvedValue({})
  prismaMock.nameFinderDoorEvent.findMany.mockReset().mockResolvedValue([])
  rateLimitMock.mockReset().mockResolvedValue({ ok: true, remaining: 10 })
  vi.stubEnv("NEXTAUTH_SECRET", "test-secret")
})

describe("open .com helpers", () => {
  it("returns the open .com for a name and ignores taken or other TLDs", () => {
    expect(openComDomain({
      slug: "brightnest",
      domains: [
        { domain: "brightnest.com", status: "available" },
        { domain: "brightnest.net", status: "available" },
      ],
    })).toBe("brightnest.com")
    expect(openComDomain({
      slug: "brightnest",
      domains: [{ domain: "brightnest.com", status: "taken" }],
    })).toBeNull()
  })

  it("builds a signup link that carries both username and domain", () => {
    expect(registerHref("brightnest", "brightnest.com")).toBe(
      "/register?username=brightnest&domain=brightnest.com",
    )
    expect(registerHref("brightnest")).toBe("/register?username=brightnest")
  })

  it("accepts only a .com that matches the carried username", () => {
    expect(carriedDomain("brightnest", "BrightNest.com")).toBe("brightnest.com")
    expect(carriedDomain("brightnest", "other.com")).toBeNull()
    expect(carriedDomain("brightnest", "brightnest.net")).toBeNull()
    expect(carriedDomain("brightnest", "https://brightnest.com")).toBeNull()
  })
})

describe("door event ingest", () => {
  it("stores a hashed shown event and never the visitor address", async () => {
    const result = await handleDoorEvent(post({ eventType: "open_com_shown" }))
    expect(result).toEqual({ status: 202, body: { success: true } })
    expect(prismaMock.nameFinderDoorEvent.create).toHaveBeenCalledTimes(1)
    const stored = prismaMock.nameFinderDoorEvent.create.mock.calls[0][0].data
    expect(stored.eventType).toBe("open_com_shown")
    expect(stored.domain).toBeNull()
    expect(stored.visitorHash).toMatch(/^[a-f0-9]{64}$/)
    expect(JSON.stringify(stored)).not.toContain("192.0.2.1")
  })

  it("stores a click with the chosen .com", async () => {
    const result = await handleDoorEvent(post({ eventType: "use_domain_click", domain: "brightnest.com" }))
    expect(result.status).toBe(202)
    expect(prismaMock.nameFinderDoorEvent.create.mock.calls[0][0].data).toMatchObject({
      eventType: "use_domain_click",
      domain: "brightnest.com",
    })
  })

  it("rejects a click without a valid .com and stores nothing", async () => {
    const result = await handleDoorEvent(post({ eventType: "use_domain_click", domain: "brightnest.net" }))
    expect(result.status).toBe(400)
    expect(prismaMock.nameFinderDoorEvent.create).not.toHaveBeenCalled()
  })

  it("refuses calls from another site", async () => {
    const result = await handleDoorEvent(post(
      { eventType: "open_com_shown" },
      { ...own, origin: "https://evil.test", "sec-fetch-site": "cross-site" },
    ))
    expect(result.status).toBe(403)
    expect(prismaMock.nameFinderDoorEvent.create).not.toHaveBeenCalled()
  })

  it("accepts bots without storing them", async () => {
    const result = await handleDoorEvent(post(
      { eventType: "open_com_shown" },
      { ...own, "user-agent": "Mozilla/5.0 (compatible; Googlebot/2.1)" },
    ))
    expect(result.status).toBe(202)
    expect(prismaMock.nameFinderDoorEvent.create).not.toHaveBeenCalled()
  })
})

describe("door stats", () => {
  it("counts unique visitors so the 5% click rate can be measured", () => {
    expect(summarizeDoorEvents([
      { eventType: "open_com_shown", visitorHash: "a" },
      { eventType: "open_com_shown", visitorHash: "a" },
      { eventType: "open_com_shown", visitorHash: "b" },
      { eventType: "use_domain_click", visitorHash: "a" },
    ])).toEqual({
      sessionsWithOpenCom: 2,
      useDomainClicks: 1,
      clickRate: 0.5,
    })
  })

  it("rotates the visitor hash each UTC day", () => {
    const input = { ip: "192.0.2.1", userAgent: BROWSER_UA, salt: "salt" }
    const monday = doorVisitorHash({ ...input, now: new Date("2026-12-21T23:00:00Z") })
    const tuesday = doorVisitorHash({ ...input, now: new Date("2026-12-22T00:00:00Z") })
    expect(monday).not.toBe(tuesday)
  })
})
