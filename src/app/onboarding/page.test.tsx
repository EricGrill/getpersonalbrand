// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import OnboardingPage from "./page"
import { pendingGoogleSignup, rememberGoogleSignup } from "@/lib/auth/google-signup"
import { trackMarketingEvent } from "@/components/analytics/marketing-analytics"

const { push, update, session } = vi.hoisted(() => ({
  push: vi.fn(), update: vi.fn(), session: { user: { username: "alice", name: "" } },
}))
vi.mock("next-auth/react", () => ({ useSession: () => ({ data: session, update }) }))
vi.mock("@/components/analytics/marketing-analytics", () => ({ trackMarketingEvent: vi.fn() }))
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }))

beforeEach(() => { vi.clearAllMocks(); sessionStorage.clear(); session.user.name = "" })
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
      .mockResolvedValueOnce({ ok: true })
    vi.stubGlobal("fetch", fetch)
    enterLinks()
    fireEvent.change(screen.getByLabelText("Link 1 URL"), { target: { value: "https://example.com" } })
    fireEvent.click(screen.getByRole("button", { name: /Create My Site/ }))
    await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("Too many requests"))
    expect((screen.getByLabelText("Link 1 URL") as HTMLInputElement).value).toBe("https://example.com")
    expect(push).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole("button", { name: /Create My Site/ }))
    await waitFor(() => expect(push).toHaveBeenCalledWith("/editor"))
    expect(screen.getByText("Your site is published!")).toBeTruthy()
    const payload = JSON.parse(fetch.mock.calls[1][1].body)
    expect(payload.blocks.find((block: { type: string }) => block.type === "hero").data.name).toBe("Ada Lovelace")
    expect(payload.blocks.find((block: { type: string }) => block.type === "links").data.links[0].url).toBe("https://example.com/")
    expect(payload.siteId).toBeUndefined()
    expect(payload.username).toBeUndefined()
    expect(update).not.toHaveBeenCalled()
  })

  it("after Google, prefills the name, keeps the chosen address and counts one signup", async () => {
    session.user.name = "Ada Lovelace"
    rememberGoogleSignup("ada")
    const fetch = vi.fn()
      .mockResolvedValueOnce({ ok: false, status: 409, json: async () => ({ error: "That address is already taken. Try another one." }) })
      .mockResolvedValueOnce({ ok: true })
    vi.stubGlobal("fetch", fetch)
    enterProfile()
    expect(trackMarketingEvent).toHaveBeenCalledTimes(1)
    expect(pendingGoogleSignup()).toBeNull()
    expect((screen.getByLabelText("Your Name") as HTMLInputElement).value).toBe("Ada Lovelace")
    expect((screen.getByLabelText("Your page address") as HTMLInputElement).value).toBe("ada")
    fireEvent.click(screen.getByRole("button", { name: /Continue/ }))
    fireEvent.click(screen.getByRole("button", { name: /Create My Site/ }))
    // A taken address returns to the step where it can be changed.
    fireEvent.change(await screen.findByLabelText("Your page address"), { target: { value: "Ada L-2" } })
    fireEvent.click(screen.getByRole("button", { name: /Continue/ }))
    fireEvent.click(screen.getByRole("button", { name: /Create My Site/ }))
    await waitFor(() => expect(push).toHaveBeenCalledWith("/editor"))
    expect(JSON.parse(fetch.mock.calls[1][1].body).username).toBe("adal-2")
    expect(update).toHaveBeenCalledWith({})
  })

  it("reports network errors without losing the current step", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Network unavailable")))
    enterLinks()
    fireEvent.click(screen.getByRole("button", { name: /Create My Site/ }))
    await waitFor(() => expect(screen.getByRole("alert").textContent).toBe("Network unavailable"))
    expect(screen.getByRole("button", { name: /Create My Site/ }).hasAttribute("disabled")).toBe(false)
  })
})
