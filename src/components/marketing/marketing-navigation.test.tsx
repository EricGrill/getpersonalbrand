import { describe, expect, it, vi } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { getServerSession } from "next-auth"
import { MarketingHeader } from "./marketing-header"
import { MarketingFooter } from "./marketing-footer"

vi.mock("next-auth", () => ({ getServerSession: vi.fn() }))
vi.mock("@/lib/auth", () => ({ authOptions: {} }))

describe("marketing blog navigation", () => {
  it.each([null, { user: { name: "Reader" }, expires: "2099-01-01" }])("shows the blog in the header for session %j", async (session) => {
    vi.mocked(getServerSession).mockResolvedValue(session)
    const html = renderToStaticMarkup(await MarketingHeader())
    expect(html).toMatch(/<a[^>]*href="\/blog"[^>]*>Blog<\/a>/)
    expect(html).toContain(session ? 'href="/dashboard"' : 'href="/register"')
  })

  it("shows the blog in the shared footer", () => {
    expect(renderToStaticMarkup(<MarketingFooter />)).toMatch(/<a[^>]*href="\/blog"[^>]*>Blog<\/a>/)
  })
})
