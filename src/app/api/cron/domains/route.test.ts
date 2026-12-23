import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { GET, POST } from "./route"
import { recordRouteWrite, refreshDomains } from "@/lib/domains"

vi.mock("@/lib/domains", () => ({
  refreshDomains: vi.fn(),
  recordRouteWrite: vi.fn(),
  recordDomainSyncError: vi.fn(),
}))

function request(method: string, authorization?: string) {
  return new Request("http://localhost/api/cron/domains", {
    method,
    headers: authorization ? { authorization } : undefined,
  })
}

beforeEach(() => {
  vi.resetAllMocks()
  vi.stubEnv("CRON_SECRET", "cron-secret")
  vi.mocked(refreshDomains).mockResolvedValue(["example.com"])
  vi.mocked(recordRouteWrite).mockResolvedValue()
})
afterEach(() => vi.unstubAllEnvs())

describe("GET /api/cron/domains", () => {
  it("rejects a missing or wrong secret", async () => {
    expect((await GET(request("GET"))).status).toBe(401)
    expect((await GET(request("GET", "Bearer nope"))).status).toBe(401)
    expect(refreshDomains).not.toHaveBeenCalled()
  })

  it("returns the verified domain list with no cache", async () => {
    const response = await GET(request("GET", "Bearer cron-secret"))
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ domains: ["example.com"] })
    expect(response.headers.get("Cache-Control")).toBe("no-store")
  })
})

describe("POST /api/cron/domains", () => {
  it("records a successful route write", async () => {
    const response = await POST(request("POST", "Bearer cron-secret"))
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ ok: true })
    expect(recordRouteWrite).toHaveBeenCalledOnce()
  })

  it("rejects an unauthorized write heartbeat", async () => {
    expect((await POST(request("POST"))).status).toBe(401)
    expect(recordRouteWrite).not.toHaveBeenCalled()
  })
})
