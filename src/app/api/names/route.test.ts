import { beforeEach, expect, it, vi } from "vitest"

const mocks = vi.hoisted(() => ({ rateLimit: vi.fn(), findNames: vi.fn() }))
vi.mock("@/lib/rate-limit", () => ({ rateLimit: mocks.rateLimit, clientIp: () => "192.0.2.1" }))
vi.mock("@/lib/name-finder", () => ({ findNames: mocks.findNames }))
import { POST } from "./route"

const post = (body: unknown) =>
  POST(new Request("http://localhost/api/names", { method: "POST", body: JSON.stringify(body) }))

beforeEach(() => {
  mocks.rateLimit.mockReset().mockResolvedValue({ ok: true, remaining: 1 })
  mocks.findNames.mockReset().mockResolvedValue({ names: [], source: "ai" })
})

it("returns names for a valid brief", async () => {
  const response = await post({ description: "Dog grooming" })
  expect(response.status).toBe(200)
  expect(mocks.findNames).toHaveBeenCalledWith({ description: "Dog grooming", style: "any", avoid: [] })
})
it("rejects a bad brief before spending any limit", async () => {
  expect((await post({ description: "" })).status).toBe(400)
  expect(mocks.rateLimit).not.toHaveBeenCalled()
})
it.each([[1], [2]])("stops at rate limit %i without searching", async (call) => {
  if (call === 2) mocks.rateLimit.mockResolvedValueOnce({ ok: true, remaining: 1 })
  mocks.rateLimit.mockResolvedValueOnce({ ok: false, remaining: 0 })
  expect((await post({ description: "Dog grooming" })).status).toBe(429)
  expect(mocks.findNames).not.toHaveBeenCalled()
})
