import React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { getServerSession } from "next-auth"
import { siteUrl } from "@/lib/site-url"
import SettingsPage from "../page"

vi.mock("next-auth", () => ({ getServerSession: vi.fn() }))
vi.mock("@/lib/auth", () => ({ authOptions: {} }))
vi.mock("next/navigation", () => ({
  redirect: (path: string) => { throw new Error(`redirect:${path}`) },
  useRouter: () => ({ refresh: vi.fn() }),
}))
vi.mock("next-auth/react", () => ({ signOut: vi.fn() }))
vi.mock("../domain-manager", () => ({ DomainManager: () => <div>Domain manager</div> }))
vi.mock("@/lib/prisma", () => ({ prisma: { user: { findUnique: vi.fn() } } }))

const findUnique = vi.fn()

beforeEach(async () => {
  vi.clearAllMocks()
  const { prisma } = await import("@/lib/prisma")
  vi.mocked(prisma.user.findUnique).mockImplementation(findUnique)
  vi.mocked(getServerSession).mockResolvedValue({ user: { id: "user-1" } } as never)
})

function user(passwordHash: string | null) {
  return {
    id: "user-1",
    email: "ada@example.com",
    name: "Ada",
    username: "ada",
    passwordHash,
    site: { id: "site-1", domains: [] },
  }
}

describe("settings account section", () => {
  it("keeps the site link and shows password controls for password accounts", async () => {
    findUnique.mockResolvedValue(user("$2b$12$secret-hash"))
    const html = renderToStaticMarkup(await SettingsPage())
    expect(html).toContain(`href="${siteUrl("ada")}"`)
    expect(html).toContain(siteUrl("ada").replace(/^https?:\/\//, ""))
    expect(html).toContain("Current password")
    expect(html).toContain("Download my data")
    expect(html).not.toContain("$2b$12$secret-hash")
    expect(html).not.toContain("passwordHash")
  })

  it("hides password controls for Google-only accounts", async () => {
    findUnique.mockResolvedValue(user(null))
    const html = renderToStaticMarkup(await SettingsPage())
    expect(html).not.toContain("Current password")
    expect(html).not.toContain("Password to confirm deletion")
    expect(html).toContain("Delete account")
  })
})
