import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import type { Prisma } from "@prisma/client"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { rateLimit } from "@/lib/rate-limit"
import { revalidatePublicSite } from "@/lib/public-site"
import { siteContentSchema } from "@/lib/validation/site-content"
import { readJson, requestError } from "@/lib/validation/request"

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    const limit = await rateLimit({ key: `site-save:${session.user.id}`, limit: 60, windowSeconds: 60 })
    if (!limit.ok) {
      return NextResponse.json({ error: "Too many saves. Try again in a minute." }, { status: 429 })
    }
    const { blocks, theme } = siteContentSchema.parse(await readJson(req))
    const site = await prisma.site.findUnique({
      where: { userId: session.user.id },
      select: { id: true, published: true, theme: true, publishedTheme: true },
    })
    if (!site) return NextResponse.json({ error: "Site not found" }, { status: 404 })

    const publishedTheme = (site.publishedTheme ?? site.theme) as Prisma.JsonObject
    const currentSearch = publishedTheme.search ?? undefined
    const nextSearch = theme.search ?? currentSearch
    const searchChanged = JSON.stringify(currentSearch) !== JSON.stringify(nextSearch)

    await prisma.site.update({
      where: { userId: session.user.id },
      data: {
        content: blocks,
        theme,
        ...(site.published && searchChanged ? {
          publishedTheme: { ...publishedTheme, ...(nextSearch ? { search: nextSearch } : {}) } as Prisma.InputJsonValue,
        } : {}),
      },
    })
    if (site.published && searchChanged) revalidatePublicSite(session.user.username)
    return NextResponse.json({ success: true })
  } catch (error) {
    return requestError(error, "Failed to save. Please try again.")
  }
}
