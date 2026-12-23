import { importSiteExport } from "@/lib/site-export"
import { accountFailure, accountJson, AccountError, requireUserId } from "../http"

const MAX_IMPORT_BYTES = 20 * 1024 * 1024

export async function POST(req: Request) {
  try {
    const userId = await requireUserId()
    const contentType = req.headers.get("content-type") ?? ""
    let archive: Buffer
    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData()
      const file = form.get("file")
      if (!(file instanceof Blob)) throw new AccountError("Choose a site export to import.", 400)
      archive = Buffer.from(await file.arrayBuffer())
    } else {
      archive = Buffer.from(await req.arrayBuffer())
    }
    if (archive.byteLength === 0) throw new AccountError("Choose a site export to import.", 400)
    if (archive.byteLength > MAX_IMPORT_BYTES) throw new AccountError("That export is too large to import.", 413)

    const imported = await importSiteExport(userId, archive)
    return accountJson({ success: true, blocks: imported.blocks.length })
  } catch (error) {
    if (error instanceof AccountError) return accountFailure(error)
    if (error instanceof Error && /zip|export|site\.json|uploads|configured|Site not found/i.test(error.message)) {
      return accountFailure(new AccountError(error.message, 400))
    }
    return accountFailure(error)
  }
}
