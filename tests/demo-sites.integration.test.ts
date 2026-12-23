import { afterAll, describe, expect, it, vi } from "vitest"
import { PrismaClient } from "@prisma/client"
import { DEMO_SITES } from "../src/lib/demo-sites"
import { siteContentSchema } from "../src/lib/validation/site-content"

vi.mock("next/cache", () => ({
  unstable_cache: (callback: () => unknown) => callback,
  revalidateTag: vi.fn(),
}))
vi.mock("../src/lib/prisma", async () => {
  const { PrismaClient } = await import("@prisma/client")
  return { prisma: new PrismaClient({ datasources: { db: { url: process.env.TEST_DATABASE_URL ?? "postgresql://unused:unused@localhost/unused" } } }) }
})
import { getPublicSiteByUsername, getPublicSiteMetadata } from "../src/lib/public-site"
import { prisma as publicPrisma } from "../src/lib/prisma"

// Read-only assertions against the committed data migration, not fixtures inserted by this test.
describe.skipIf(!process.env.TEST_DATABASE_URL)("published internal template examples", () => {
  const prisma = new PrismaClient({ datasources: { db: { url: process.env.TEST_DATABASE_URL } } })
  afterAll(async () => { await prisma.$disconnect(); await publicPrisma.$disconnect() })

  it("serves built-in artwork from the current app origin", async () => {
    vi.stubEnv("NEXT_PUBLIC_APP_DOMAIN", "localhost:38376")
    try {
      const site = await getPublicSiteByUsername(DEMO_SITES[0].username)
      const hero = site!.content.find((block) => block.type === "hero")!
      expect(hero.data.imageUrl).toBe("http://localhost:38376/examples/modern-hero.svg")
    } finally {
      vi.unstubAllEnvs()
    }
  })

  it.each(DEMO_SITES)("publishes $template with a fictional label and no login or contact targets", async (example) => {
    const owner = await prisma.user.findUniqueOrThrow({ where: { username: example.username }, include: { site: true, accounts: true } })
    expect(owner.email).toBe(`${example.username}@examples.invalid`)
    expect(owner.passwordHash).toBeNull()
    expect(owner.accounts).toEqual([])
    expect(owner.site?.id).toBe(example.siteId)
    expect(owner.site?.publishedContent).toEqual(example.blocks)
    expect(owner.site?.publishedTheme).toEqual(example.theme)
    const site = await getPublicSiteByUsername(example.username)
    expect(site).not.toBeNull()
    expect(siteContentSchema.safeParse({ blocks: site!.content, theme: site!.theme }).success).toBe(true)
    expect(site!.content.some((block) => block.type === "about" && block.data.title === "Example site made with GetPersonalBrand")).toBe(true)
    expect(site!.content.some((block) => block.type === "contact")).toBe(false)
    expect(getPublicSiteMetadata(site!, `https://getpersonalbrand.com/site/${example.username}`).title).toContain("Example:")
  })
})
