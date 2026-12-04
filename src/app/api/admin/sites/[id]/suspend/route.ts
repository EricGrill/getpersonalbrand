import { NextResponse } from "next/server"
import { expirePublicSite } from "@/lib/public-site"
import { logAdminAction, readJson, suspendSchema, suspendSite, withAdmin } from "@/lib/admin"

type Context = { params: Promise<{ id: string }> }

export function POST(req: Request, { params }: Context) {
  return withAdmin(async (admin) => {
    const { id } = await params
    const parsed = suspendSchema.safeParse(await readJson(req))
    if (!parsed.success) return NextResponse.json({ error: "A reason is required." }, { status: 400 })
    if (!(await suspendSite(id, parsed.data.reason))) {
      return NextResponse.json({ error: "Site not found" }, { status: 404 })
    }
    await expirePublicSite({ siteId: id })
    logAdminAction(admin, "site.suspend", { type: "site", id })
    return NextResponse.json({ ok: true })
  })
}
