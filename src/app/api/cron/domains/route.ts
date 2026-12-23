import { NextResponse } from "next/server"
import { cronAuthorized } from "@/lib/analytics/retention"
import { refreshDomains } from "@/lib/domains"
import { retryContactNotices } from "@/lib/contact"

export const dynamic = "force-dynamic"

// Called every minute by gpb-domain-sync on the server for proxy routes and contact notice retries.
export async function GET(req: Request) {
  if (!cronAuthorized(req.headers.get("authorization"), process.env.CRON_SECRET?.trim())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  try {
    const [domains, contactNotices] = await Promise.all([refreshDomains(), retryContactNotices()])
    return NextResponse.json({ domains, contactNotices }, { headers: { "Cache-Control": "no-store" } })
  } catch (error) {
    console.error("Scheduled refresh failed:", error instanceof Error ? error.message : "unknown error")
    return NextResponse.json({ error: "Refresh failed." }, { status: 500 })
  }
}
