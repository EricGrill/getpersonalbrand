import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { z } from "zod"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { rateLimit } from "@/lib/rate-limit"
import { revalidatePublicSite, getPublicSiteByUsername } from "@/lib/public-site"
import { siteContentSchema } from "@/lib/validation/site-content"
import { readJson, requestError } from "@/lib/validation/request"

const publishSchema = z.strictObject({ published: z.boolean() })

async function verifyPublicSite(
  username: string,
  expectPublished: boolean,
  expectedPublishedAt: Date | null,
): Promise<boolean> {
  const site = await getPublicSiteByUsername(username)
  if (expectPublished) {
    return site !== null && site.publishedAt === expectedPublishedAt?.toISOString()
  }
  return site === null
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    const limit = await rateLimit({ key: `site-publish:${session.user.id}`, limit: 20, windowSeconds: 60 })
    if (!limit.ok) {
      return NextResponse.json({ error: "Too many publish requests. Try again in a minute." }, { status: 429 })
    }
    const { published } = publishSchema.parse(await readJson(req))
    const site = await prisma.site.findUnique({
      where: { userId: session.user.id },
      select: { id: true, content: true, theme: true },
    })
    if (!site) return NextResponse.json({ error: "Site not found" }, { status: 404 })

    let publishedAt: Date | null = null
    if (published) {
      const draft = siteContentSchema.parse({ blocks: site.content, theme: site.theme })
      publishedAt = new Date()
      await prisma.site.update({
        where: { userId: session.user.id },
        data: { published: true, publishedContent: draft.blocks, publishedTheme: draft.theme, publishedAt },
      })
    } else {
      await prisma.site.update({ where: { userId: session.user.id }, data: { published: false } })
    }

    const domains = await prisma.domain.findMany({
      where: { siteId: site.id, status: "verified", verifiedAt: { not: null } },
      select: { domain: true },
    })
    const verifiedDomains = domains.map((d) => d.domain)

    revalidatePublicSite(session.user.username!, verifiedDomains)

    const live = await verifyPublicSite(session.user.username!, published, publishedAt)

    return NextResponse.json({ success: true, published, live })
  } catch (error) {
    return requestError(error, "Failed to update publication. Please try again.")
  }
}
