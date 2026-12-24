// @vitest-environment jsdom
import React from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { getProviders, signIn } from "next-auth/react"
import { useSearchParams } from "next/navigation"
import { GoogleSignIn } from "./_components/GoogleSignIn"
import LoginPage from "./login/page"
import { pendingGoogleSignup } from "@/lib/auth/google-signup"
import { EmailLinkForm } from "./_components/EmailLinkForm"
import { ResetPasswordForm } from "./reset-password/ResetPasswordForm"
import { VerifyEmailForm } from "./verify-email/VerifyEmailForm"

vi.mock("next-auth/react", () => ({ getProviders: vi.fn(), signIn: vi.fn() }))
vi.mock("next/navigation", () => ({ useSearchParams: vi.fn(), useRouter: vi.fn() }))
const fetchMock = vi.fn()
const token = "a".repeat(64)

beforeEach(() => {
  vi.resetAllMocks()
  vi.stubGlobal("fetch", fetchMock)
  vi.mocked(useSearchParams).mockReturnValue(new URLSearchParams({ token }) as ReturnType<typeof useSearchParams>)
})
afterEach(() => { cleanup(); vi.unstubAllGlobals() })

function jsonResponse(body: unknown, ok = true) {
  return { ok, json: async () => body }
}

describe("Google sign-in button", () => {
  it("does not render when the provider is unconfigured", async () => {
    vi.mocked(getProviders).mockResolvedValue(null)
    const { container } = render(<GoogleSignIn />)
    await waitFor(() => expect(getProviders).toHaveBeenCalled())
    expect(container.textContent).toBe("")
  })

  it("starts Google sign-in when configured", async () => {
    vi.mocked(getProviders).mockResolvedValue({ google: { id: "google", name: "Google", type: "oauth", signinUrl: "/api/auth/signin/google", callbackUrl: "/api/auth/callback/google" } } as Awaited<ReturnType<typeof getProviders>>)
    render(<GoogleSignIn username="ada" />)
    fireEvent.click(await screen.findByRole("button", { name: "Continue with Google" }))
    expect(signIn).toHaveBeenCalledWith("google", { callbackUrl: "/dashboard" })
    expect(pendingGoogleSignup()).toBe("ada")
  })
})

describe("login page after a failed Google sign-in", () => {
  it.each([["EmailNotVerified", "already has an account"], ["AccessDenied", "did not work"]])("explains %s", (code, text) => {
    vi.mocked(getProviders).mockResolvedValue(null)
    vi.mocked(useSearchParams).mockReturnValue(new URLSearchParams({ error: code }) as never)
    render(<LoginPage />)
    expect(screen.getByText(new RegExp(text))).toBeTruthy()
  })
})

describe("recovery forms", () => {
  it("requests a reset and shows the generic server response", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ message: "If an eligible account exists, check your email." }))
    render(<EmailLinkForm />)
    fireEvent.change(screen.getByLabelText("Email address"), { target: { value: "alice@example.com" } })
    fireEvent.click(screen.getByRole("button", { name: "Send reset link" }))
    expect((await screen.findByRole("status")).textContent).toContain("If an eligible account exists")
    expect(fetchMock).toHaveBeenCalledWith("/api/auth/forgot-password", expect.objectContaining({ body: JSON.stringify({ email: "alice@example.com" }) }))
  })

  it("shows rate-limit failures and permits another request", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ error: "Too many attempts. Please try again in 15 minutes." }, false))
    render(<EmailLinkForm verification />)
    fireEvent.change(screen.getByLabelText("Email address"), { target: { value: "alice@example.com" } })
    fireEvent.click(screen.getByRole("button", { name: "Resend verification email" }))
    expect((await screen.findByRole("alert")).textContent).toContain("Too many attempts")
    expect(fetchMock).toHaveBeenCalledWith("/api/auth/resend-verification", expect.any(Object))
    expect((screen.getByRole("button") as HTMLButtonElement).disabled).toBe(false)
  })

  it("submits the reset token and new password, then replaces the form with confirmation", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ message: "Password updated. Sign in with your new password." }))
    render(<ResetPasswordForm />)
    expect((screen.getByLabelText("New password") as HTMLInputElement).minLength).toBe(10)
    fireEvent.change(screen.getByLabelText("New password"), { target: { value: "new-password-123" } })
    fireEvent.click(screen.getByRole("button", { name: "Set new password" }))
    expect((await screen.findByRole("status")).textContent).toContain("Password updated")
    expect(screen.queryByLabelText("New password")).toBeNull()
    expect(fetchMock).toHaveBeenCalledWith("/api/auth/reset-password", expect.objectContaining({ body: JSON.stringify({ token, password: "new-password-123" }) }))
  })

  it("handles missing reset tokens without submitting a request", () => {
    vi.mocked(useSearchParams).mockReturnValue(new URLSearchParams() as ReturnType<typeof useSearchParams>)
    render(<ResetPasswordForm />)
    expect(screen.getByRole("alert").textContent).toContain("invalid")
    expect(screen.getByRole("link").getAttribute("href")).toBe("/forgot-password")
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it("requires explicit confirmation before consuming a verification link", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ message: "Email verified." }))
    render(<VerifyEmailForm />)
    expect(fetchMock).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole("button", { name: "Verify email" }))
    expect((await screen.findByRole("status")).textContent).toBe("Email verified.")
    expect(fetchMock).toHaveBeenCalledWith("/api/auth/verify-email", expect.objectContaining({ body: JSON.stringify({ token }) }))
  })

  it("offers a resend action after an expired verification link", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ error: "This verification link is invalid or expired." }, false))
    render(<VerifyEmailForm />)
    fireEvent.click(screen.getByRole("button", { name: "Verify email" }))
    expect((await screen.findByRole("alert")).textContent).toContain("expired")
    expect(screen.getByRole("button", { name: "Resend verification email" })).toBeTruthy()
  })
})
