// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import OnboardingPage from "./page"

const { push } = vi.hoisted(() => ({ push: vi.fn() }))
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }))

beforeEach(() => { push.mockReset() })
afterEach(() => { cleanup(); vi.unstubAllGlobals() })

function enterProfile() {
  render(<OnboardingPage />)
  fireEvent.click(screen.getByRole("button", { name: /Modern/ }))
  fireEvent.click(screen.getByRole("button", { name: /Continue/ }))
}

function enterLinks() {
  enterProfile()
  fireEvent.change(screen.getByLabelText("Your Name"), { target: { value: "Ada Lovelace" } })
  fireEvent.click(screen.getByRole("button", { name: /Continue/ }))
}

describe("onboarding", () => {
  it("requires a name before advancing to links", () => {
    enterProfile()
    fireEvent.click(screen.getByRole("button", { name: /Continue/ }))
    expect(screen.getByRole("alert").textContent).toContain("Enter your name")
    expect(screen.getByLabelText("Your Name")).toBeTruthy()
  })

  it("rejects unsafe links before making a save request", async () => {
    const fetch = vi.fn()
    vi.stubGlobal("fetch", fetch)
    enterLinks()
    fireEvent.change(screen.getByLabelText("Link 1 URL"), { target: { value: "javascript:alert(1)" } })
    fireEvent.click(screen.getByRole("button", { name: /Create My Site/ }))
    await waitFor(() => expect(screen.getByRole("alert")).toBeTruthy())
    expect(fetch).not.toHaveBeenCalled()
    expect(push).not.toHaveBeenCalled()
  })

  it("keeps user inputs after a failed save and supports retry", async () => {
    const fetch = vi.fn()
      .mockResolvedValueOnce({ ok: false, json: async () => ({ error: "Too many requests. Please try again." }) })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ success: true, username: "alice" }) })
    vi.stubGlobal("fetch", fetch)
    enterLinks()
    fireEvent.change(screen.getByLabelText("Link 1 URL"), { target: { value: "https://example.com" } })
    fireEvent.click(screen.getByRole("button", { name: /Create My Site/ }))
    await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("Too many requests"))
    expect((screen.getByLabelText("Link 1 URL") as HTMLInputElement).value).toBe("https://example.com")
    expect(push).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole("button", { name: /Create My Site/ }))
    await waitFor(() => expect(screen.getByText("Your site is published!")).toBeTruthy())
    expect(push).not.toHaveBeenCalled()
    expect(screen.getByText("https://getpersonalbrand.com/site/alice")).toBeTruthy()
    const payload = JSON.parse(fetch.mock.calls[1][1].body)
    expect(payload.blocks.find((block: { type: string }) => block.type === "hero").data.name).toBe("Ada Lovelace")
    expect(payload.blocks.find((block: { type: string }) => block.type === "links").data.links[0].url).toBe("https://example.com/")
    expect(payload.siteId).toBeUndefined()
  })

  it("stays on the published screen with copy, open, QR downloads, and keep editing", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal("navigator", { clipboard: { writeText } })
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: true, username: "alice" }),
    }))
    enterLinks()
    fireEvent.click(screen.getByRole("button", { name: /Create My Site/ }))
    await waitFor(() => expect(screen.getByRole("heading", { name: "Your site is published!" })).toBeTruthy())
    expect(push).not.toHaveBeenCalled()
    expect(screen.queryByText("Redirecting you to the editor...")).toBeNull()
    expect(screen.getByText("https://getpersonalbrand.com/site/alice")).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: "Copy link" }))
    await waitFor(() => expect(writeText).toHaveBeenCalledWith("https://getpersonalbrand.com/site/alice"))
    expect(screen.getByRole("link", { name: "Open" }).getAttribute("href")).toBe("https://getpersonalbrand.com/site/alice")
    expect(screen.getByRole("button", { name: "Download QR (PNG)" })).toBeTruthy()
    expect(screen.getByRole("button", { name: "Download QR (SVG)" })).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: "Keep editing" }))
    expect(push).toHaveBeenCalledWith("/editor")
  })

  it("reports network errors without losing the current step", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Network unavailable")))
    enterLinks()
    fireEvent.click(screen.getByRole("button", { name: /Create My Site/ }))
    await waitFor(() => expect(screen.getByRole("alert").textContent).toBe("Network unavailable"))
    expect(screen.getByRole("button", { name: /Create My Site/ }).hasAttribute("disabled")).toBe(false)
  })
})
