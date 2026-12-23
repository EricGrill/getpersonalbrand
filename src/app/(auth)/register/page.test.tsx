// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { cleanup, render, screen } from "@testing-library/react"
import { useSearchParams } from "next/navigation"
import RegisterPage from "./page"

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: vi.fn(),
}))
vi.mock("next-auth/react", () => ({ signIn: vi.fn() }))
vi.mock("../_components/GoogleSignIn", () => ({ GoogleSignIn: () => null }))

beforeEach(() => {
  sessionStorage.clear()
})
afterEach(() => {
  cleanup()
})

describe("register handoff from the name finder", () => {
  it("pre-fills the username and keeps the chosen domain on the page", () => {
    vi.mocked(useSearchParams).mockReturnValue(
      new URLSearchParams({ username: "brightnest", domain: "brightnest.com" }) as ReturnType<typeof useSearchParams>,
    )
    render(<RegisterPage />)
    expect(screen.getByDisplayValue("brightnest")).toBeTruthy()
    expect(screen.getByText(/brightnest\.com/)).toBeTruthy()
  })

  it("still pre-fills only the username when no domain was carried", () => {
    vi.mocked(useSearchParams).mockReturnValue(
      new URLSearchParams({ username: "brightnest" }) as ReturnType<typeof useSearchParams>,
    )
    render(<RegisterPage />)
    expect(screen.getByDisplayValue("brightnest")).toBeTruthy()
    expect(screen.queryByText(/for your free site/i)).toBeNull()
  })
})
