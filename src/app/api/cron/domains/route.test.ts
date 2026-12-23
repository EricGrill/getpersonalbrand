import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { refreshDomains } from "@/lib/domains"
import { retryContactNotices } from "@/lib/contact"
import { GET } from "./route"

vi.mock("@/lib/domains", () => ({ refreshDomains: vi.fn(async () => ["owner.example.com"]) }))
vi.mock("@/lib/contact", () => ({
  retryContactNotices: vi.fn(async () => ({ attempted: 1, sent: 1, failed: 0, skipped: 0 })),
}))

const request = (authorization?: string) => new Request("http://localhost/api/cron/domains", {
  headers: authorization ? { authorization } : undefined,
})

beforeEach(() => {
  vi.clearAllMocks()
  vi.stubEnv("CRON_SECRET", "test-cron-secret")
})

afterEach(() => {
  vi.unstubAllEnvs()
})

describe("GET /api/cron/domains", () => {
  it("keeps the cron endpoint guarded", async () => {
    expect((await GET(request())).status).toBe(401)
    expect(refreshDomains).not.toHaveBeenCalled()
    expect(retryContactNotices).not.toHaveBeenCalled()
  })

  it("runs domain refresh and contact notice retries on the existing schedule", async () => {
    const response = await GET(request("Bearer test-cron-secret"))
    expect(response.status).toBe(200)
    expect(refreshDomains).toHaveBeenCalledTimes(1)
    expect(retryContactNotices).toHaveBeenCalledTimes(1)
    expect(await response.json()).toEqual({
      domains: ["owner.example.com"],
      contactNotices: { attempted: 1, sent: 1, failed: 0, skipped: 0 },
    })
    expect(response.headers.get("cache-control")).toBe("no-store")
  })
})
