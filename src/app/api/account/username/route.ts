import { prisma } from "@/lib/prisma"
import { normalizeUsername, validateUsername } from "@/lib/usernames"
import { accountBody, accountFailure, accountJson, AccountError, requireUserId } from "../http"
import { readSessionToken, writeSessionToken } from "../session-cookie"

const WINDOW_MS = 30 * 24 * 60 * 60 * 1000

function rateKey(userId: string) {
  return `account:username:${userId}`
}

export async function POST(req: Request) {
  try {
    const userId = await requireUserId()
    const requested = (await accountBody(req)).username
    if (typeof requested !== "string") throw new AccountError("Enter a username.", 400)
    const username = normalizeUsername(requested)
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, username: true } })
    if (!user) throw new AccountError("Unauthorized", 401)
    if (username === user.username) return accountJson({ username })

    const validation = validateUsername(username)
    if (!validation.ok) throw new AccountError(validation.error ?? "Enter a valid username.", 400)

    const token = await readSessionToken(req)
    const windowStart = new Date()
    const cutoff = new Date(Date.now() - WINDOW_MS)
    let changed = false
    try {
      changed = await prisma.$transaction(async (tx) => {
        await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${rateKey(user.id)})::bigint)`
        const recent = await tx.rateLimit.findFirst({
          where: { key: rateKey(user.id), windowStart: { gte: cutoff } },
          orderBy: { windowStart: "desc" },
        })
        if (recent) {
          const again = new Date(recent.windowStart.getTime() + WINDOW_MS).toISOString().slice(0, 10)
          throw new AccountError(`You can change your username once every 30 days. You can change it again on ${again}.`, 429)
        }
        const taken = await tx.user.findUnique({ where: { username }, select: { id: true } })
        if (taken && taken.id !== user.id) throw new AccountError("Username already taken", 400)
        if (taken) return false
        await tx.rateLimit.deleteMany({ where: { key: rateKey(user.id), windowStart: { lt: cutoff } } })
        await tx.user.update({ where: { id: user.id }, data: { username } })
        await tx.rateLimit.create({ data: { key: rateKey(user.id), windowStart, count: 1 } })
        return true
      })
    } catch (error) {
      if (error instanceof AccountError) throw error
      if ((error as { code?: string }).code === "P2002") throw new AccountError("Username already taken", 400)
      throw error
    }

    if (!changed) return accountJson({ username })
    const response = accountJson({ username })
    try {
      await writeSessionToken(req, response, token, { username })
    } catch (error) {
      await prisma.user.update({ where: { id: user.id }, data: { username: user.username } })
      await prisma.rateLimit.delete({ where: { key_windowStart: { key: rateKey(user.id), windowStart } } }).catch(() => undefined)
      if (error instanceof AccountError) throw error
      return accountJson({ error: "Your username was not changed because the session could not be refreshed." }, 500)
    }
    return response
  } catch (error) {
    return accountFailure(error)
  }
}
