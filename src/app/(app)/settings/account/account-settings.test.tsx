// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { AccountSettings } from "./account-settings"

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }))
vi.mock("next-auth/react", () => ({ signOut: vi.fn() }))

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn())
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe("AccountSettings", () => {
  it("offers password change, username change, site download, import, and confirmed deletion", async () => {
    render(<AccountSettings name="Ada" username="ada" hasPassword />)
    expect(screen.getByRole("heading", { name: "Change password" })).toBeTruthy()
    expect(screen.getByRole("heading", { name: "Change username" })).toBeTruthy()
    expect(screen.getByRole("link", { name: "Download my site" }).getAttribute("href")).toBe("/api/account/export")
    expect(screen.getByLabelText("Import a site export")).toBeTruthy()
    expect(screen.getByRole("heading", { name: "Delete account" })).toBeTruthy()
    await userEvent.type(screen.getByLabelText("Type your username"), "ada")
    expect((screen.getByRole("button", { name: "Delete account" }) as HTMLButtonElement).disabled).toBe(false)
  })
})
