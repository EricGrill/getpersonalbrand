import { prisma } from "@/lib/prisma"
import { accountBody, accountFailure, accountJson, AccountError, requireUserId } from "../http"
import { readSessionToken, writeSessionToken } from "../session-cookie"

const NAME_MAX = 100

export function parseDisplayName(value: unknown) {
  if (typeof value !== "string") throw new AccountError("Enter a valid name.", 400)
  const name = value.trim()
  if (!name) return null
  if (name.length > NAME_MAX) throw new AccountError("Name must be at most 100 characters.", 400)
  if (/[\u0000-\u001f\u007f]/.test(name)) throw new AccountError("Enter a valid name.", 400)
  return name
}

export async function PATCH(req: Request) {
  try {
    const userId = await requireUserId()
    const name = parseDisplayName((await accountBody(req)).name)
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, name: true } })
    if (!user) throw new AccountError("Unauthorized", 401)
    const token = await readSessionToken(req)
    await prisma.user.update({ where: { id: user.id }, data: { name } })
    const response = accountJson({ name })
    try {
      await writeSessionToken(req, response, token, { name })
    } catch (error) {
      await prisma.user.update({ where: { id: user.id }, data: { name: user.name } })
      if (error instanceof AccountError) throw error
      return accountJson({ error: "Your name was not changed because the session could not be refreshed." }, 500)
    }
    return response
  } catch (error) {
    return accountFailure(error)
  }
}
