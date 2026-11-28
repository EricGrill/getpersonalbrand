import { NextResponse } from "next/server"
import { countUnreadMessagesForUser } from "@/lib/contact"
import { sessionUserId } from "../session"

export async function GET() {
  try {
    const userId = await sessionUserId()
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    return NextResponse.json({ unread: await countUnreadMessagesForUser(userId) })
  } catch (error) {
    console.error("Unread count error:", error instanceof Error ? error.message : "unknown error")
    return NextResponse.json({ error: "Failed to load unread count" }, { status: 500 })
  }
}
