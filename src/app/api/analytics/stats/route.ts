import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { getSiteStats, parseRange } from "@/lib/analytics/stats"

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const days = parseRange(new URL(req.url).searchParams.get("days"))
    if (!days) {
      return NextResponse.json({ error: "days must be 7, 30 or 90" }, { status: 400 })
    }

    const site = await prisma.site.findUnique({
      where: { userId: session.user.id },
      select: { id: true, content: true, publishedContent: true, published: true },
    })
    if (!site) {
      return NextResponse.json({ error: "No site found" }, { status: 404 })
    }

    const stats = await getSiteStats(site, days)
    return NextResponse.json({ ...stats, published: site.published })
  } catch (error) {
    console.error("Analytics stats error:", error instanceof Error ? error.message : "unknown error")
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 })
  }
}
