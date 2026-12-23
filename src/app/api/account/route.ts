import { revalidatePath } from "next/cache"
import bcrypt from "bcryptjs"
import { DomainError, releaseDomain } from "@/lib/domains"
import { prisma } from "@/lib/prisma"
import { revalidatePublicSite } from "@/lib/public-site"
import { deleteAllUploads, UploadError } from "@/lib/uploads"
import { normalizeUsername } from "@/lib/usernames"
import { accountBody, accountFailure, accountJson, AccountError, requireUserId } from "./http"
import { clearSessionCookie } from "./session-cookie"

export async function DELETE(req: Request) {
  try {
    const userId = await requireUserId()
    const body = await accountBody(req)
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { site: { include: { domains: { select: { id: true, domain: true } } } } },
    })
    if (!user) throw new AccountError("Unauthorized", 401)

    const confirmation = typeof body.username === "string" ? normalizeUsername(body.username) : ""
    if (!confirmation || confirmation !== user.username) {
      throw new AccountError("Type your username to confirm account deletion.", 400)
    }
    if (user.passwordHash) {
      if (typeof body.password !== "string" || !body.password) {
        throw new AccountError("Enter your current password to confirm deletion.", 400)
      }
      const currentMatches = await bcrypt.compare(body.password, user.passwordHash)
      if (!currentMatches) throw new AccountError("Current password is incorrect.", 400)
    }

    const domains = user.site?.domains ?? []
    try {
      for (const domain of domains) await releaseDomain(domain.id, user.id)
    } catch (error) {
      const message = error instanceof DomainError ? error.message : "Custom domains could not be removed, so your account was not deleted."
      const status = error instanceof DomainError ? error.status : 502
      return accountJson({ error: message }, status)
    }

    try {
      await deleteAllUploads(user.id)
    } catch (error) {
      const message = error instanceof UploadError ? error.message : "Uploaded files could not be deleted, so your account was not deleted."
      const status = error instanceof UploadError ? error.status : 502
      return accountJson({ error: message }, status)
    }

    await prisma.user.delete({ where: { id: user.id } })
    const domainNames = domains.map((domain) => domain.domain)
    revalidatePublicSite(user.username, domainNames)
    revalidatePath(`/s/${user.username}`)
    revalidatePath("/s/_custom")
    const response = accountJson({ success: true })
    clearSessionCookie(req, response)
    return response
  } catch (error) {
    return accountFailure(error)
  }
}
