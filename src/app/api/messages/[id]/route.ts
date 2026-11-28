import { NextResponse } from "next/server"
import { deleteMessageForUser, messageUpdateSchema, setMessageReadForUser } from "@/lib/contact"
import { sessionUserId } from "../session"

type Context = { params: Promise<{ id: string }> }

const NOT_FOUND = { error: "Message not found" }

export async function PATCH(req: Request, { params }: Context) {
  try {
    const userId = await sessionUserId()
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    const { id } = await params
    const parsed = messageUpdateSchema.safeParse(await req.json().catch(() => null))
    if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 })
    const updated = await setMessageReadForUser(userId, id, parsed.data.read)
    if (!updated) return NextResponse.json(NOT_FOUND, { status: 404 })
    return NextResponse.json({ ok: true, read: parsed.data.read })
  } catch (error) {
    console.error("Update message error:", error instanceof Error ? error.message : "unknown error")
    return NextResponse.json({ error: "Failed to update message" }, { status: 500 })
  }
}

export async function DELETE(_req: Request, { params }: Context) {
  try {
    const userId = await sessionUserId()
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    const { id } = await params
    const deleted = await deleteMessageForUser(userId, id)
    if (!deleted) return NextResponse.json(NOT_FOUND, { status: 404 })
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error("Delete message error:", error instanceof Error ? error.message : "unknown error")
    return NextResponse.json({ error: "Failed to delete message" }, { status: 500 })
  }
}
