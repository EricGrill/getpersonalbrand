import { NextResponse } from "next/server"
import { handleMarketingTrackEvent } from "@/lib/analytics/marketing-ingest"

export async function POST(req: Request) {
  try {
    const result = await handleMarketingTrackEvent(req)
    return NextResponse.json(result.body, { status: result.status })
  } catch (error) {
    console.error("Marketing analytics tracking error:", error instanceof Error ? error.message : "unknown error")
    return NextResponse.json({ error: "Could not record the event." }, { status: 500 })
  }
}
