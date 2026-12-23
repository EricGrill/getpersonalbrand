import { getServerSession } from "next-auth"
import { NextResponse } from "next/server"
import { handleMarketingTrackEvent } from "@/lib/analytics/marketing-ingest"
import { authOptions } from "@/lib/auth"

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    const result = await handleMarketingTrackEvent(req, new Date(), session?.user?.id ?? null)
    return NextResponse.json(result.body, { status: result.status })
  } catch (error) {
    console.error("Marketing analytics tracking error:", error instanceof Error ? error.message : "unknown error")
    return NextResponse.json({ error: "Could not record the event." }, { status: 500 })
  }
}
