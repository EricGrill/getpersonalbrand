import { buildSiteExport } from "@/lib/site-export"
import { accountFailure, AccountError, requireUserId } from "../http"

export async function GET() {
  try {
    const userId = await requireUserId()
    const archive = await buildSiteExport(userId)
    return new Response(new Uint8Array(archive), {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": 'attachment; filename="getpersonalbrand-site.zip"',
        "Cache-Control": "no-store",
      },
    })
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return accountFailure(new AccountError("Unauthorized", 401))
    }
    return accountFailure(error)
  }
}
