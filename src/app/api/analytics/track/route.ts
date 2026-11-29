import { NextResponse } from "next/server"
import { handleTrackEvent } from "@/lib/analytics/ingest"

export async function POST(req: Request) {
  try {
    const result = await handleTrackEvent(req)
    return NextResponse.json(result.body, { status: result.status })
  } catch (error) {
    console.error("Analytics tracking error:", error instanceof Error ? error.message : "unknown error")
    return NextResponse.json({ error: "Could not record the event." }, { status: 500 })
  }
}
