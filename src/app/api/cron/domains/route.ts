import { NextResponse } from "next/server"
import { cronAuthorized } from "@/lib/analytics/retention"
import { recordDomainSyncError, recordRouteWrite, refreshDomains } from "@/lib/domains"

export const dynamic = "force-dynamic"

function unauthorized(req: Request) {
  if (!cronAuthorized(req.headers.get("authorization"), process.env.CRON_SECRET?.trim())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  return null
}

// Called every minute by gpb-domain-sync on the server, which writes the proxy's routes from this list.
export async function GET(req: Request) {
  const denied = unauthorized(req)
  if (denied) return denied
  try {
    return NextResponse.json({ domains: await refreshDomains() }, { headers: { "Cache-Control": "no-store" } })
  } catch (error) {
    const message = error instanceof Error ? error.message : "unknown error"
    console.error("Domain refresh failed:", message)
    await recordDomainSyncError(message).catch(() => undefined)
    return NextResponse.json({ error: "Refresh failed." }, { status: 500 })
  }
}

// The sync script POSTs here after it writes Traefik routes, including when the file did not change.
export async function POST(req: Request) {
  const denied = unauthorized(req)
  if (denied) return denied
  try {
    await recordRouteWrite()
    return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } })
  } catch (error) {
    console.error("Domain route heartbeat failed:", error instanceof Error ? error.message : "unknown error")
    return NextResponse.json({ error: "Heartbeat failed." }, { status: 500 })
  }
}
