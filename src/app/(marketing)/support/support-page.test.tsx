// @vitest-environment jsdom
import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import SupportPage from "./page"

describe("Support page", () => {
  it("shows a real contact form for account and privacy requests", () => {
    render(<SupportPage />)
    expect(screen.getByRole("heading", { name: "Support" })).toBeTruthy()
    expect(screen.getByLabelText("Name")).toBeTruthy()
    expect(screen.getByLabelText("Email")).toBeTruthy()
    expect(screen.getByLabelText("Message")).toBeTruthy()
    expect(screen.getByRole("button", { name: "Send message" })).toBeTruthy()
  })
})
