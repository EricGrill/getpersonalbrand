import { NextResponse } from "next/server"
import { cronAuthorized } from "@/lib/analytics/retention"
import { refreshDomains } from "@/lib/domains"

export const dynamic = "force-dynamic"

// Called every minute by gpb-domain-sync on the server, which writes the proxy's routes from this list.
export async function GET(req: Request) {
  if (!cronAuthorized(req.headers.get("authorization"), process.env.CRON_SECRET?.trim())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  try {
    return NextResponse.json({ domains: await refreshDomains() }, { headers: { "Cache-Control": "no-store" } })
  } catch (error) {
    console.error("Domain refresh failed:", error instanceof Error ? error.message : "unknown error")
    return NextResponse.json({ error: "Refresh failed." }, { status: 500 })
  }
}
