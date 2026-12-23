// @vitest-environment jsdom

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { MarketingAnalytics } from "./marketing-analytics"

const route = vi.hoisted(() => ({ pathname: "/", segment: null as string | null }))
vi.mock("next/navigation", () => ({
  usePathname: () => route.pathname,
  useSelectedLayoutSegment: () => route.segment,
}))

describe("MarketingAnalytics", () => {
  const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 202 }))

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock)
    fetchMock.mockClear()
    route.pathname = "/"
    route.segment = null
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

  it("tracks name finder views and its links into registration", () => {
    route.pathname = "/names"
    route.segment = "(marketing)"
    const { getByText } = render(
      <>
        <MarketingAnalytics />
        <a href="/register?username=acme" onClick={(event) => event.preventDefault()}>Start my site</a>
      </>,
    )
    fireEvent.click(getByText("Start my site"))
    expect(fetchMock.mock.calls.map(([, init]) => JSON.parse(init.body))).toEqual([
      { eventType: "page_view", path: "/names", referrer: null },
      { eventType: "builder_start", path: "/names", referrer: null },
    ])
  })

  // A customer's own domain also serves "/": the proxy rewrites it to /d/<domain> or /s/<username>.
  it.each(["d", "s"])("sends nothing from a customer site rendered by /%s", (segment) => {
    route.segment = segment
    const { getByText } = render(
      <>
        <MarketingAnalytics />
        <a href="/register" onClick={(event) => event.preventDefault()}>Join</a>
      </>,
    )
    fireEvent.click(getByText("Join"))
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
