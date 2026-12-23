import { NextResponse } from "next/server"
import { getMarketingStats } from "@/lib/analytics/marketing-stats"
import { cronAuthorized } from "@/lib/analytics/retention"
import { parseRange } from "@/lib/analytics/stats"

export const dynamic = "force-dynamic"

const headers = { "cache-control": "no-store" }

/** Read-only marketing totals for reporting agents. Its token opens nothing else. */
export async function GET(req: Request) {
  const token = process.env.MARKETING_STATS_TOKEN?.trim()
  if (!token) return NextResponse.json({ error: "MARKETING_STATS_TOKEN is not configured." }, { status: 503, headers })
  if (!cronAuthorized(req.headers.get("authorization"), token)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers })
  }
  const days = parseRange(new URL(req.url).searchParams.get("days"))
  if (!days) return NextResponse.json({ error: "days must be 7, 30 or 90." }, { status: 400, headers })
  try {
    return NextResponse.json(await getMarketingStats(days), { headers })
  } catch (error) {
    console.error("Marketing stats failed:", error instanceof Error ? error.message : "unknown error")
    return NextResponse.json({ error: "Could not load the stats." }, { status: 500, headers })
  }
}
