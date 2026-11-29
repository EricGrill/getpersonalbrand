import { NextResponse } from "next/server"
import { cronAuthorized, pruneAnalytics } from "@/lib/analytics/retention"

export const dynamic = "force-dynamic"

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET?.trim()
  if (!secret) {
    return NextResponse.json({ error: "CRON_SECRET is not configured" }, { status: 503 })
  }
  if (!cronAuthorized(req.headers.get("authorization"), secret)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  try {
    const deleted = await pruneAnalytics()
    return NextResponse.json({ ok: true, deleted })
  } catch (error) {
    console.error("Analytics prune error:", error instanceof Error ? error.message : "unknown error")
    return NextResponse.json({ error: "Prune failed" }, { status: 500 })
  }
}
