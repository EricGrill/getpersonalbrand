import { getServerSession } from "next-auth"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { handleMarketingTrackEvent } from "@/lib/analytics/marketing-ingest"
import { POST } from "./route"

vi.mock("next-auth", () => ({ getServerSession: vi.fn() }))
vi.mock("@/lib/auth", () => ({ authOptions: {} }))
vi.mock("@/lib/analytics/marketing-ingest", () => ({ handleMarketingTrackEvent: vi.fn() }))

const sessionMock = vi.mocked(getServerSession)
const trackMock = vi.mocked(handleMarketingTrackEvent)

describe("POST /api/analytics/marketing", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    trackMock.mockResolvedValue({ status: 202, body: { success: true } })
  })

  it("uses the server session instead of a request-body user ID", async () => {
    sessionMock.mockResolvedValue({ user: { id: "session-owner", username: "owner" }, expires: "2027-01-01" })
    const req = new Request("http://localhost/api/analytics/marketing", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ path: "/dashboard", eventType: "resume_link_click", userId: "request-body-user" }),
    })

    const response = await POST(req)

    expect(trackMock).toHaveBeenCalledWith(req, expect.any(Date), "session-owner")
    expect(response.status).toBe(202)
  })

  it("passes no owner ID for an anonymous request", async () => {
    sessionMock.mockResolvedValue(null)
    const req = new Request("http://localhost/api/analytics/marketing", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ path: "/", eventType: "page_view" }),
    })

    await POST(req)

    expect(trackMock).toHaveBeenCalledWith(req, expect.any(Date), null)
  })
})
