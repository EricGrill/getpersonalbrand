import { beforeEach, expect, it, vi } from "vitest"

const mocks = vi.hoisted(() => ({
  handleDoorEvent: vi.fn(),
  doorStats: vi.fn(),
  withAdmin: vi.fn(),
}))

vi.mock("@/lib/name-finder/door", () => ({
  handleDoorEvent: mocks.handleDoorEvent,
  doorStats: mocks.doorStats,
}))
vi.mock("@/lib/admin", () => ({ withAdmin: mocks.withAdmin }))

import { GET, POST } from "./route"

beforeEach(() => {
  mocks.handleDoorEvent.mockReset().mockResolvedValue({ status: 202, body: { success: true } })
  mocks.doorStats.mockReset().mockResolvedValue({ sessionsWithOpenCom: 20, useDomainClicks: 1, clickRate: 0.05 })
  mocks.withAdmin.mockReset().mockImplementation(async (handler: () => Promise<Response>) => handler())
})

it("records a fake-door event", async () => {
  const response = await POST(new Request("https://gpb.test/api/names/door", { method: "POST", body: "{}" }))
  expect(response.status).toBe(202)
  expect(await response.json()).toEqual({ success: true })
})

it("returns the 30-day click rate to an admin", async () => {
  const response = await GET()
  expect(response.status).toBe(200)
  expect(await response.json()).toEqual({ sessionsWithOpenCom: 20, useDomainClicks: 1, clickRate: 0.05 })
  expect(mocks.doorStats).toHaveBeenCalled()
})
