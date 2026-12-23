import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/prisma"
import { revalidatePublicSite } from "@/lib/public-site"
import { normalizeUsername, validateUsername } from "@/lib/usernames"
import { accountBody, accountFailure, accountJson, AccountError, requireUserId } from "../http"
import { readSessionToken, writeSessionToken } from "../session-cookie"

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

    const taken = await prisma.user.findUnique({ where: { username }, select: { id: true } })
    if (taken && taken.id !== user.id) throw new AccountError("Username already taken", 400)

    const site = await prisma.site.findUnique({
      where: { userId: user.id },
      select: { domains: { select: { domain: true } } },
    })
    const domains = site?.domains.map((domain) => domain.domain) ?? []

    try {
      await prisma.user.update({ where: { id: user.id }, data: { username } })
    } catch (error) {
      if ((error as { code?: string }).code === "P2002") throw new AccountError("Username already taken", 400)
      throw error
    }

    revalidatePublicSite(user.username, domains)
    revalidatePublicSite(username, domains)
    revalidatePath(`/s/${user.username}`)
    revalidatePath(`/s/${username}`)
    revalidatePath("/s/_custom")

    const token = await readSessionToken(req)
    const response = accountJson({ username })
    await writeSessionToken(req, response, token, { username })
    return response
  } catch (error) {
    return accountFailure(error)
  }
}
