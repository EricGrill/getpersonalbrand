import { NextResponse } from "next/server"
import { handleReportSubmission } from "./report"

export async function POST(req: Request) {
  try {
    const result = await handleReportSubmission(req)
    return NextResponse.json(result.body, { status: result.status })
  } catch (error) {
    console.error("Report submission error:", error instanceof Error ? error.message : "unknown error")
    return NextResponse.json({ error: "Could not send your report. Please try again." }, { status: 500 })
  }
}
