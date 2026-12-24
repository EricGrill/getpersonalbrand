// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest"
import { cleanup, render, screen } from "@testing-library/react"
import { getServerSession } from "next-auth"
import { MarketingHeader } from "@/components/marketing/marketing-header"

vi.mock("next-auth", () => ({ getServerSession: vi.fn() }))
vi.mock("next-auth/react", () => ({ signOut: vi.fn() }))
vi.mock("next/navigation", () => ({ usePathname: () => "/names" }))
vi.mock("@/lib/auth", () => ({ authOptions: {} }))
vi.mock("@/app/(app)/messages/unread-badge", () => ({ UnreadMessagesBadge: () => null }))

afterEach(cleanup)
const hrefs = () => screen.getAllByRole("link").map((link) => link.getAttribute("href"))

describe("navigation on public pages", () => {
  it("gives signed-in people the full app menu", async () => {
    vi.mocked(getServerSession).mockResolvedValue({ user: { id: "u1", username: "ada" }, expires: "" })
    render(await MarketingHeader())
    expect(hrefs()).toEqual(expect.arrayContaining(["/dashboard", "/editor", "/analytics", "/messages", "/names", "/settings"]))
    expect(screen.getByRole("button", { name: "Sign out" })).toBeTruthy()
    expect(screen.getByRole("link", { name: "Name finder" }).getAttribute("aria-current")).toBe("page")
    expect(hrefs()).not.toContain("/login")
  })

  it("offers sign in and signup to everyone else", async () => {
    vi.mocked(getServerSession).mockResolvedValue(null)
    render(await MarketingHeader())
    expect(hrefs()).toEqual(["/", "/names", "/login", "/register"])
  })
})
