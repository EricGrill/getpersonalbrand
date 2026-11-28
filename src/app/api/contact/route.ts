import { NextResponse } from "next/server"
import { handleContactSubmission } from "@/lib/contact"

export async function POST(req: Request) {
  try {
    const result = await handleContactSubmission(req)
    return NextResponse.json(result.body, { status: result.status })
  } catch (error) {
    console.error("Contact submission error:", error instanceof Error ? error.message : "unknown error")
    return NextResponse.json({ error: "Could not send your message. Please try again." }, { status: 500 })
  }
}
