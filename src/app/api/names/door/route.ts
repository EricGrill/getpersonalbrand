import { NextResponse } from "next/server"
import { withAdmin } from "@/lib/admin"
import { doorStats, handleDoorEvent } from "@/lib/name-finder/door"

export async function POST(req: Request) {
  try {
    const result = await handleDoorEvent(req)
    return NextResponse.json(result.body, { status: result.status })
  } catch (error) {
    console.error("Name finder door tracking error:", error instanceof Error ? error.message : "unknown error")
    return NextResponse.json({ error: "Could not record the event." }, { status: 500 })
  }
}

export async function GET() {
  return withAdmin(async () => NextResponse.json(await doorStats()))
}
