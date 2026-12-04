import { NextResponse } from "next/server"
import { expirePublicSite } from "@/lib/public-site"
import { disableUser, logAdminAction, withAdmin } from "@/lib/admin"

type Context = { params: Promise<{ id: string }> }

export function POST(_req: Request, { params }: Context) {
  return withAdmin(async (admin) => {
    const { id } = await params
    if (id === admin.id) return NextResponse.json({ error: "You cannot disable your own account." }, { status: 400 })
    if (!(await disableUser(id))) return NextResponse.json({ error: "User not found" }, { status: 404 })
    await expirePublicSite({ userId: id })
    logAdminAction(admin, "user.disable", { type: "user", id })
    return NextResponse.json({ ok: true })
  })
}
