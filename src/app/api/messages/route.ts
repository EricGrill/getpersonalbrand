import { NextResponse } from "next/server"
import { countUnreadMessagesForUser, listMessagesForUser } from "@/lib/contact"
import { sessionUserId } from "./session"

export async function GET() {
  try {
    const userId = await sessionUserId()
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    const [messages, unread] = await Promise.all([
      listMessagesForUser(userId),
      countUnreadMessagesForUser(userId),
    ])
    return NextResponse.json({ messages, unread })
  } catch (error) {
    console.error("List messages error:", error instanceof Error ? error.message : "unknown error")
    return NextResponse.json({ error: "Failed to load messages" }, { status: 500 })
  }
}
