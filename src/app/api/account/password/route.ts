import bcrypt from "bcryptjs"
import { passwordError } from "@/lib/auth/validation"
import { prisma } from "@/lib/prisma"
import { accountBody, accountFailure, accountJson, AccountError, requireUserId } from "../http"

export async function POST(req: Request) {
  try {
    const userId = await requireUserId()
    const body = await accountBody(req)
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, passwordHash: true } })
    if (!user) throw new AccountError("Unauthorized", 401)
    if (!user.passwordHash) throw new AccountError("This account does not have a password.", 400)
    if (typeof body.currentPassword !== "string" || !body.currentPassword) {
      throw new AccountError("Enter your current password.", 400)
    }
    const currentMatches = await bcrypt.compare(body.currentPassword, user.passwordHash)
    if (!currentMatches) throw new AccountError("Current password is incorrect.", 400)
    const nextPasswordError = passwordError(body.newPassword)
    if (nextPasswordError) throw new AccountError(nextPasswordError, 400)

    const passwordHash = await bcrypt.hash(body.newPassword as string, 12)
    await prisma.user.update({ where: { id: user.id }, data: { passwordHash } })
    return accountJson({ success: true })
  } catch (error) {
    return accountFailure(error)
  }
}
