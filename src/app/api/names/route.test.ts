import { beforeEach, describe, expect, it, vi } from "vitest"

const mocks = vi.hoisted(() => ({ rateLimit: vi.fn(), findNames: vi.fn() }))
vi.mock("@/lib/rate-limit", () => ({ rateLimit: mocks.rateLimit, clientIp: () => "192.0.2.1" }))
vi.mock("@/lib/name-finder", () => ({ findNames: mocks.findNames }))
import { RefusedBrief } from "@/lib/name-finder/ai"
import { POST } from "./route"

const own = { host: "gpb.test", origin: "https://gpb.test", "sec-fetch-site": "same-origin", "content-type": "application/json" }
const post = (body: unknown = { description: "Dog grooming" }, headers: Record<string, string> = own) =>
  POST(new Request("https://gpb.test/api/names", { method: "POST", headers, body: JSON.stringify(body) }))
const overAt = (part: string) =>
  mocks.rateLimit.mockImplementation(async ({ key }: { key: string }) => ({ ok: !key.startsWith(part), remaining: 0 }))

beforeEach(() => {
  mocks.rateLimit.mockReset().mockResolvedValue({ ok: true, remaining: 1 })
  mocks.findNames.mockReset().mockResolvedValue({ names: [], source: "ai" })
})

it("returns names for a valid brief", async () => {
  expect((await post()).status).toBe(200)
  expect(mocks.findNames).toHaveBeenCalledWith({ description: "Dog grooming", style: "any", avoid: [] }, true)
})
it("rejects a bad brief before spending any limit", async () => {
  expect((await post({ description: "" })).status).toBe(400)
  expect(mocks.rateLimit).not.toHaveBeenCalled()
})
it.each([
  ["another site", { ...own, origin: "https://evil.test", "sec-fetch-site": "cross-site" }],
  ["another site without fetch metadata", { host: own.host, origin: "https://evil.test", "content-type": "application/json" }],
  ["a sandboxed page", { ...own, origin: "null" }],
  ["a plain-text form", { ...own, "content-type": "text/plain" }],
  ["a bare script", { host: own.host, "content-type": "application/json" }],
])("refuses calls from %s", async (_, headers) => {
  expect((await post(undefined, headers)).status).toBe(403)
  expect(mocks.rateLimit).not.toHaveBeenCalled()
})

describe("limits", () => {
  it.each(["names:minute:", "names:hour:", "names:day:", "names:all"])("stops at %s", async (key) => {
    overAt(key)
    expect((await post()).status).toBe(429)
    expect(mocks.findNames).not.toHaveBeenCalled()
  })
  it("keeps working without the AI when the AI allowance is spent", async () => {
    overAt("names:ai")
    expect((await post()).status).toBe(200)
    expect(mocks.findNames).toHaveBeenCalledWith(expect.anything(), false)
  })
  it("never stores the visitor's address", async () => {
    await post()
    expect(JSON.stringify(mocks.rateLimit.mock.calls)).not.toContain("192.0.2.1")
  })
  it("turns searches away when too many are running, then recovers", async () => {
    let finish = () => {}
    const gate = new Promise<void>((resolve) => { finish = resolve })
    mocks.findNames.mockImplementation(async () => { await gate; return { names: [], source: "ai" } })
    const running = Array.from({ length: 9 }, () => post())
    expect((await Promise.race(running)).status).toBe(503)
    finish()
    expect((await Promise.all(running)).filter((r) => r.status === 200)).toHaveLength(8)
    expect((await post()).status).toBe(200)
  })
})

it("explains a refused brief", async () => {
  mocks.findNames.mockRejectedValue(new RefusedBrief())
  expect((await post()).status).toBe(422)
})
