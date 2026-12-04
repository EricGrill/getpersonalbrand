// @vitest-environment jsdom
import React from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { signOut } from "next-auth/react"
import { useRouter } from "next/navigation"
import { siteUrl } from "@/lib/site-url"
import { DashboardNav } from "@/components/dashboard/DashboardNav"
import { AccountSettings } from "./account-settings"

const refresh = vi.fn()

vi.mock("next-auth/react", () => ({ signOut: vi.fn() }))
vi.mock("next/navigation", () => ({ useRouter: vi.fn(), usePathname: () => "/settings" }))
vi.mock("@/app/(app)/messages/unread-badge", () => ({ UnreadMessagesBadge: () => null }))

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } })
}

beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(useRouter).mockReturnValue({ refresh } as never)
  vi.stubGlobal("fetch", vi.fn())
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe("AccountSettings", () => {
  it("hides password fields for accounts without a password", () => {
    render(<AccountSettings name="Ada" username="ada" hasPassword={false} />)
    expect(screen.queryByLabelText("Current password")).toBeNull()
    expect(screen.queryByLabelText("New password")).toBeNull()
    expect(screen.queryByLabelText("Password to confirm deletion")).toBeNull()
    expect(screen.getByText(/old address stops working immediately/i)).toBeTruthy()
    expect(screen.getByRole("link", { name: "Download my data" }).getAttribute("href")).toBe("/api/account/export")
  })

  it("shows password change and deletion confirmation for password accounts", () => {
    render(<AccountSettings name="Ada" username="ada" hasPassword />)
    expect(screen.getByLabelText("Current password")).toBeTruthy()
    expect(screen.getByLabelText("New password")).toBeTruthy()
    expect(screen.getByLabelText("Password to confirm deletion")).toBeTruthy()
  })

  it("shows an incorrect current password and does not refresh the page", async () => {
    vi.mocked(fetch).mockResolvedValue(jsonResponse({ error: "Current password is incorrect." }, 400))
    render(<AccountSettings name="Ada" username="ada" hasPassword />)
    await userEvent.type(screen.getByLabelText("Current password"), "wrong-password")
    await userEvent.type(screen.getByLabelText("New password"), "replacement-password")
    await userEvent.click(screen.getByRole("button", { name: "Update password" }))
    expect((await screen.findByRole("alert")).textContent).toContain("Current password is incorrect.")
    expect(refresh).not.toHaveBeenCalled()
    expect(signOut).not.toHaveBeenCalled()
  })

  it("refreshes the session view after a username change", async () => {
    vi.mocked(fetch).mockResolvedValue(jsonResponse({ username: "grace" }))
    render(<AccountSettings name="Ada" username="ada" hasPassword={false} />)
    const field = screen.getByLabelText("New username")
    await userEvent.clear(field)
    await userEvent.type(field, "grace")
    await userEvent.click(screen.getByRole("button", { name: "Change username" }))
    expect((await screen.findByRole("status")).textContent).toContain("old address no longer works")
    expect(refresh).toHaveBeenCalled()
    const [, init] = vi.mocked(fetch).mock.calls[0]
    expect(JSON.parse(String(init?.body))).toEqual({ username: "grace" })
  })

  it("signs out only after deletion succeeds", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(jsonResponse({ error: "Type your username to confirm account deletion." }, 400))
    render(<AccountSettings name="Ada" username="ada" hasPassword />)
    await userEvent.type(screen.getByLabelText("Type your username"), "ada")
    await userEvent.type(screen.getByLabelText("Password to confirm deletion"), "current-password")
    await userEvent.click(screen.getByRole("button", { name: "Delete account" }))
    expect((await screen.findByRole("alert")).textContent).toContain("Type your username")
    expect(signOut).not.toHaveBeenCalled()

    vi.mocked(fetch).mockResolvedValueOnce(jsonResponse({ success: true }))
    await userEvent.click(screen.getByRole("button", { name: "Delete account" }))
    expect(signOut).toHaveBeenCalledWith({ callbackUrl: "/" })
    const [, init] = vi.mocked(fetch).mock.calls.at(-1)!
    expect(JSON.parse(String(init?.body))).toEqual({ username: "ada", password: "current-password" })
  })
})

describe("nav after a username change", () => {
  it("links View Site through siteUrl for the session username", () => {
    render(<DashboardNav user={{ name: "Ada", email: "ada@example.com", username: "grace" }} />)
    expect(screen.getByRole("link", { name: /view site/i }).getAttribute("href")).toBe(siteUrl("grace"))
  })
})
