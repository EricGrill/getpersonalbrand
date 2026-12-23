import { beforeEach, describe, expect, it, vi } from "vitest"
import { createBlock, DEFAULT_THEME } from "@/types/blocks"
import { prisma } from "@/lib/prisma"
import { uploadUserImage, uploadsConfigured } from "@/lib/uploads"
import { createZip, readZip } from "@/lib/zip"
import { buildSiteExport, importSiteExport } from "./site-export"

vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: { findUnique: vi.fn() },
    site: { findUnique: vi.fn(), update: vi.fn() },
    upload: { findMany: vi.fn() },
  },
}))
vi.mock("@/lib/uploads", () => ({ uploadUserImage: vi.fn(), uploadsConfigured: vi.fn(() => true) }))

const hero = {
  ...createBlock("hero"),
  data: {
    name: "Ada Lovelace",
    headline: "Notes",
    bio: "Writer",
    imageUrl: "https://files.chainbytes.com/bucket/u/user-1/hero.png",
  },
}

beforeEach(() => {
  vi.resetAllMocks()
  vi.mocked(uploadsConfigured).mockReturnValue(true)
  vi.stubGlobal("fetch", vi.fn(async () => new Response(Buffer.from("png-bytes"), { status: 200 })))
})

describe("site export and import", () => {
  it("packs blocks, theme, messages and uploaded images into a zip", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValue({
      id: "user-1",
      username: "ada",
      name: "Ada",
      site: {
        content: [hero],
        theme: DEFAULT_THEME,
        published: true,
        publishedContent: [hero],
        publishedTheme: DEFAULT_THEME,
        contactMessages: [{ name: "Visitor", email: "v@example.com", message: "Hi", createdAt: new Date("2026-01-01"), readAt: null }],
      },
    } as never)
    vi.mocked(prisma.upload.findMany).mockResolvedValue([
      { url: "https://files.chainbytes.com/bucket/u/user-1/hero.png", pathname: "u/user-1/hero.png", contentType: "image/png" },
    ] as never)

    const archive = await buildSiteExport("user-1")
    const files = Object.fromEntries(readZip(archive).map((file) => [file.name, file.data]))
    const payload = JSON.parse(files["site.json"].toString("utf8"))
    expect(payload.site.content).toEqual([hero])
    expect(payload.site.theme).toEqual(DEFAULT_THEME)
    expect(payload.messages).toEqual([
      expect.objectContaining({ name: "Visitor", email: "v@example.com", message: "Hi" }),
    ])
    expect(files["images/hero.png"].toString()).toBe("png-bytes")
    expect(payload.images).toEqual([
      { url: hero.data.imageUrl, file: "images/hero.png", contentType: "image/png" },
    ])
  })

  it("reimports the same blocks into another account and rewrites image URLs", async () => {
    const exported = createZip([
      {
        name: "site.json",
        data: Buffer.from(JSON.stringify({
          version: 1,
          site: { content: [hero], theme: DEFAULT_THEME },
          images: [{ url: hero.data.imageUrl, file: "images/hero.png", contentType: "image/png" }],
        })),
      },
      { name: "images/hero.png", data: Buffer.from("png-bytes") },
    ])
    vi.mocked(prisma.site.findUnique).mockResolvedValue({ id: "fresh-site" } as never)
    vi.mocked(uploadUserImage).mockResolvedValue({
      url: "https://files.chainbytes.com/bucket/u/fresh/new.png",
    } as never)
    vi.mocked(prisma.site.update).mockResolvedValue({} as never)

    await importSiteExport("fresh-user", exported)

    expect(uploadUserImage).toHaveBeenCalledWith({ userId: "fresh-user", file: Buffer.from("png-bytes") })
    expect(prisma.site.update).toHaveBeenCalledWith({
      where: { userId: "fresh-user" },
      data: {
        content: [{ ...hero, data: { ...hero.data, imageUrl: "https://files.chainbytes.com/bucket/u/fresh/new.png" } }],
        theme: DEFAULT_THEME,
      },
    })
  })
})
