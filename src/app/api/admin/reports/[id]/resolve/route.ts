import { NextResponse } from "next/server"
import { logAdminAction, readJson, resolveReport, resolveSchema, withAdmin } from "@/lib/admin"

type Context = { params: Promise<{ id: string }> }

export function POST(req: Request, { params }: Context) {
  return withAdmin(async (admin) => {
    const { id } = await params
    const parsed = resolveSchema.safeParse(await readJson(req))
    if (!parsed.success) return NextResponse.json({ error: "A note is required." }, { status: 400 })
    if (!(await resolveReport(id, parsed.data.note))) {
      return NextResponse.json({ error: "Report not found" }, { status: 404 })
    }
    logAdminAction(admin, "report.resolve", { type: "report", id })
    return NextResponse.json({ ok: true })
  })
}
