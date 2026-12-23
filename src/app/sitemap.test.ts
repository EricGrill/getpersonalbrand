import { beforeEach, describe, expect, it, vi } from "vitest"
import { DEFAULT_THEME } from "@/types/blocks"
import { siteUrl } from "@/lib/site-url"

const prismaMock = vi.hoisted(() => ({ site: { findMany: vi.fn() } }))

vi.mock("@/lib/prisma", () => ({ prisma: prismaMock }))
vi.mock("next/cache", () => ({
  unstable_cache: <T extends (...args: never[]) => unknown>(callback: T) => callback,
}))

import sitemap from "./sitemap"

function site(username: string, publishedTheme: unknown, theme = DEFAULT_THEME) {
  return {
    publishedAt: new Date("2026-12-01T12:00:00Z"),
    updatedAt: new Date("2026-12-02T12:00:00Z"),
    publishedTheme,
    theme,
    user: { username },
  }
}

beforeEach(() => vi.clearAllMocks())

describe("sitemap search visibility", () => {
  it("omits sites whose published search switch is off and keeps legacy sites", async () => {
    prismaMock.site.findMany.mockResolvedValue([
      site("legacy", null),
      site("visible", { ...DEFAULT_THEME, search: { title: "", description: "", showInSearch: true } }),
      site("hidden", { ...DEFAULT_THEME, search: { title: "", description: "", showInSearch: false } }),
      site("published-visible", { ...DEFAULT_THEME, search: { title: "", description: "", showInSearch: true } },
        { ...DEFAULT_THEME, search: { title: "", description: "", showInSearch: false } }),
      site("published-hidden", { ...DEFAULT_THEME, search: { title: "", description: "", showInSearch: false } },
        { ...DEFAULT_THEME, search: { title: "", description: "", showInSearch: true } }),
    ])

    const urls = (await sitemap()).map((entry) => entry.url)

    expect(urls).toContain(siteUrl("legacy"))
    expect(urls).toContain(siteUrl("visible"))
    expect(urls).toContain(siteUrl("published-visible"))
    expect(urls).not.toContain(siteUrl("hidden"))
    expect(urls).not.toContain(siteUrl("published-hidden"))
  })
})
