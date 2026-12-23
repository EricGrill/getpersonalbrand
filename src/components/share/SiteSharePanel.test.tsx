// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest"
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { SiteSharePanel } from "./SiteSharePanel"

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe("SiteSharePanel", () => {
  it("copies the canonical URL and offers open plus QR downloads", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal("navigator", { clipboard: { writeText } })
    render(<SiteSharePanel url="https://getpersonalbrand.com/site/alice?utm_source=share" variant="full" />)
    expect(screen.getByText("https://getpersonalbrand.com/site/alice")).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: "Copy link" }))
    await waitFor(() => expect(writeText).toHaveBeenCalledWith("https://getpersonalbrand.com/site/alice"))
    expect(screen.getByRole("link", { name: "Open" }).getAttribute("href")).toBe("https://getpersonalbrand.com/site/alice")
    expect(screen.getByRole("button", { name: "Download QR (PNG)" })).toBeTruthy()
    expect(screen.getByRole("button", { name: "Download QR (SVG)" })).toBeTruthy()
    expect(screen.getByRole("img", { name: "QR code for https://getpersonalbrand.com/site/alice" })).toBeTruthy()
  })
})
