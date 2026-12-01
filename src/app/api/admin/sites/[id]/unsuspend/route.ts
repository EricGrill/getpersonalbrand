import { NextResponse } from "next/server"
import { logAdminAction, unsuspendSite, withAdmin } from "@/lib/admin"

type Context = { params: Promise<{ id: string }> }

export function POST(_req: Request, { params }: Context) {
  return withAdmin(async (admin) => {
    const { id } = await params
    if (!(await unsuspendSite(id))) return NextResponse.json({ error: "Site not found" }, { status: 404 })
    logAdminAction(admin, "site.unsuspend", { type: "site", id })
    return NextResponse.json({ ok: true })
  })
}
