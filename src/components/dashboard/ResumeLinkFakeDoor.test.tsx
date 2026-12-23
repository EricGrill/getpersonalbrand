// @vitest-environment jsdom

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { ResumeLinkFakeDoor } from "./ResumeLinkFakeDoor"

describe("ResumeLinkFakeDoor", () => {
  const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 202 }))

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock)
    fetchMock.mockClear()
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it("records an impression and opens the explainer with a tracked click", async () => {
    const { getByRole, getByText } = render(<ResumeLinkFakeDoor />)

    await waitFor(() => expect(fetchMock).toHaveBeenCalledWith("/api/analytics/marketing", expect.objectContaining({
      body: JSON.stringify({ eventType: "resume_link_impression", path: "/dashboard", referrer: null }),
      keepalive: true,
    })))

    fireEvent.click(getByRole("button", { name: /Get a link for your résumé/ }))

    expect(getByRole("dialog")).toBeTruthy()
    expect(getByText("No tagged link has been created yet.", { exact: false })).toBeTruthy()
    expect(fetchMock).toHaveBeenCalledWith("/api/analytics/marketing", expect.objectContaining({
      body: JSON.stringify({ eventType: "resume_link_click", path: "/dashboard", referrer: null }),
      keepalive: true,
    }))
  })

  it("keeps Tab and Shift+Tab focus inside the explainer", () => {
    const { getByRole } = render(<ResumeLinkFakeDoor />)
    fireEvent.click(getByRole("button", { name: /Get a link for your résumé/ }))

    const closeButton = getByRole("button", { name: "Close explainer" })
    const doneButton = getByRole("button", { name: "Got it" })
    expect(closeButton).toBe(document.activeElement)

    fireEvent.keyDown(document, { key: "Tab", shiftKey: true })
    expect(doneButton).toBe(document.activeElement)

    fireEvent.keyDown(document, { key: "Tab" })
    expect(closeButton).toBe(document.activeElement)
  })

  it("closes with Escape without recording another impression", async () => {
    const { getByRole, queryByRole } = render(<ResumeLinkFakeDoor />)
    fireEvent.click(getByRole("button", { name: /Get a link for your résumé/ }))
    fireEvent.keyDown(document, { key: "Escape" })

    await waitFor(() => expect(queryByRole("dialog")).toBeNull())
    expect(getByRole("button", { name: /Get a link for your résumé/ })).toBe(document.activeElement)
    expect(fetchMock.mock.calls.map(([, init]) => JSON.parse(init.body).eventType)).toEqual([
      "resume_link_impression",
      "resume_link_click",
    ])
  })
})
