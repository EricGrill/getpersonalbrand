import { prisma } from "@/lib/prisma"
import { uploadUserImage, uploadsConfigured } from "@/lib/uploads"
import { siteContentSchema } from "@/lib/validation/site-content"
import { createZip, readZip, type ZipEntry } from "@/lib/zip"
import type { Block, SiteTheme } from "@/types/blocks"

export const SITE_EXPORT_VERSION = 1

type ExportImage = { url: string; file: string; contentType: string }

type ExportPayload = {
  version: number
  exportedAt: string
  profile: { username: string; name: string | null }
  site: {
    content: unknown
    theme: unknown
    published: boolean
    publishedContent: unknown
    publishedTheme: unknown
  } | null
  messages: Array<{ name: string; email: string; message: string; createdAt: Date | string; readAt: Date | string | null }>
  images: ExportImage[]
}

function imageFileName(pathname: string, index: number) {
  const base = pathname.split("/").pop() || `image-${index}`
  return `images/${base.replace(/[^a-zA-Z0-9._-]/g, "_")}`
}

async function fetchImage(url: string): Promise<Buffer | null> {
  try {
    const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(15_000) })
    if (!response.ok) return null
    return Buffer.from(await response.arrayBuffer())
  } catch {
    return null
  }
}

export async function buildSiteExport(userId: string): Promise<Buffer> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      site: { include: { contactMessages: { orderBy: { createdAt: "asc" } } } },
    },
  })
  if (!user) throw new Error("Unauthorized")

  const uploads = await prisma.upload.findMany({
    where: { userId },
    orderBy: { createdAt: "asc" },
    select: { url: true, pathname: true, contentType: true },
  })

  const files: ZipEntry[] = []
  const images: ExportImage[] = []
  for (const [index, upload] of uploads.entries()) {
    const data = await fetchImage(upload.url)
    if (!data) continue
    const file = imageFileName(upload.pathname, index)
    files.push({ name: file, data })
    images.push({ url: upload.url, file, contentType: upload.contentType })
  }

  const payload: ExportPayload = {
    version: SITE_EXPORT_VERSION,
    exportedAt: new Date().toISOString(),
    profile: { username: user.username, name: user.name },
    site: user.site ? {
      content: user.site.content,
      theme: user.site.theme,
      published: user.site.published,
      publishedContent: user.site.publishedContent,
      publishedTheme: user.site.publishedTheme,
    } : null,
    messages: (user.site?.contactMessages ?? []).map((message) => ({
      name: message.name,
      email: message.email,
      message: message.message,
      createdAt: message.createdAt,
      readAt: message.readAt,
    })),
    images,
  }

  files.unshift({ name: "site.json", data: Buffer.from(JSON.stringify(payload, null, 2)) })
  return createZip(files)
}

function rewriteUrls(value: unknown, urls: Map<string, string>): unknown {
  if (typeof value === "string") return urls.get(value) ?? value
  if (Array.isArray(value)) return value.map((item) => rewriteUrls(item, urls))
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, rewriteUrls(item, urls)]))
  }
  return value
}

function parseExport(archive: Buffer): { payload: ExportPayload; files: Map<string, Buffer> } {
  const looksLikeZip = archive.length >= 2 && archive[0] === 0x50 && archive[1] === 0x4b
  if (!looksLikeZip) {
    const payload = JSON.parse(archive.toString("utf8")) as ExportPayload
    return { payload, files: new Map() }
  }
  const entries = readZip(archive)
  const files = new Map(entries.map((entry) => [entry.name, entry.data]))
  const json = files.get("site.json")
  if (!json) throw new Error("This export is missing site.json.")
  return { payload: JSON.parse(json.toString("utf8")) as ExportPayload, files }
}

export async function importSiteExport(userId: string, archive: Buffer): Promise<{ blocks: Block[]; theme: SiteTheme }> {
  const site = await prisma.site.findUnique({ where: { userId }, select: { id: true } })
  if (!site) throw new Error("Site not found")

  const { payload, files } = parseExport(archive)
  const rewritten = new Map<string, string>()
  for (const image of payload.images ?? []) {
    const data = files.get(image.file)
    if (!data) continue
    if (!uploadsConfigured()) throw new Error("Image uploads are not configured, so this export cannot restore images.")
    const uploaded = await uploadUserImage({ userId, file: data })
    rewritten.set(image.url, uploaded.url)
  }

  const content = rewriteUrls(payload.site?.content ?? [], rewritten)
  const theme = payload.site?.theme
  const parsed = siteContentSchema.parse({ blocks: content, theme })
  await prisma.site.update({
    where: { userId },
    data: { content: parsed.blocks, theme: parsed.theme },
  })
  return parsed
}
