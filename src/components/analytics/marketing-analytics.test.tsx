// @vitest-environment jsdom

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { MarketingAnalytics } from "./marketing-analytics"

vi.mock("next/navigation", () => ({ usePathname: () => "/" }))

describe("MarketingAnalytics", () => {
  const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 202 }))

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock)
    fetchMock.mockClear()
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it("tracks a page view and a builder start when Next.js prevents link default navigation", async () => {
    const { getByText } = render(
      <>
        <MarketingAnalytics />
        <a href="/register" onClick={(event) => event.preventDefault()}>Start free</a>
      </>,
    )

    await waitFor(() => expect(fetchMock).toHaveBeenCalledWith("/api/analytics/marketing", expect.objectContaining({
      body: JSON.stringify({ eventType: "page_view", path: "/", referrer: null }),
    })))
    fireEvent.click(getByText("Start free"))
    expect(fetchMock).toHaveBeenCalledWith("/api/analytics/marketing", expect.objectContaining({
      body: JSON.stringify({ eventType: "builder_start", path: "/", referrer: null }),
      keepalive: true,
    }))
  })
})
