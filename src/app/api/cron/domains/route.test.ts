import { beforeEach, describe, expect, it, vi } from "vitest"
import { refreshDomains } from "@/lib/domains"
import { GET } from "./route"

vi.mock("@/lib/domains", () => ({ refreshDomains: vi.fn() }))

beforeEach(() => {
  vi.resetAllMocks()
  vi.stubEnv("CRON_SECRET", "cron-secret")
  vi.mocked(refreshDomains).mockResolvedValue(["example.com"])
})

function request(auth?: string) {
  return new Request("http://localhost/api/cron/domains", {
    headers: auth ? { authorization: auth } : {},
  })
}

describe("GET /api/cron/domains", () => {
  it("rejects a missing or wrong secret before refreshing", async () => {
    expect((await GET(request())).status).toBe(401)
    expect((await GET(request("Bearer wrong"))).status).toBe(401)
    expect(refreshDomains).not.toHaveBeenCalled()
  })

  it("records a successful sync by refreshing domains", async () => {
    const response = await GET(request("Bearer cron-secret"))
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ domains: ["example.com"] })
    expect(response.headers.get("Cache-Control")).toBe("no-store")
    expect(refreshDomains).toHaveBeenCalledOnce()
  })
})
