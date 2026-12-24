import { NextResponse } from "next/server"
import { revalidatePath } from "next/cache"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { rateLimit } from "@/lib/rate-limit"
import { siteContentSchema } from "@/lib/validation/site-content"
import { normalizeUsername, validateUsername } from "@/lib/usernames"
import { readJson, requestError } from "@/lib/validation/request"

// The username belongs to the account; the rest must match the strict site schema.
function splitUsername(body: unknown): { username?: string; content: unknown } {
  if (!body || typeof body !== "object" || Array.isArray(body) || !("username" in body)) return { content: body }
  const { username, ...content } = body
  return { username: typeof username === "string" ? normalizeUsername(username) : "", content }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    const limit = await rateLimit({ key: `onboarding:${session.user.id}`, limit: 10, windowSeconds: 60 })
    if (!limit.ok) {
      return NextResponse.json({ error: "Too many attempts. Try again in a minute." }, { status: 429 })
    }
    const { username, content } = splitUsername(await readJson(req))
    const { blocks, theme } = siteContentSchema.parse(content)
    const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { id: true } })
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 })

    const data = { content: blocks, theme, publishedContent: blocks, publishedTheme: theme, publishedAt: new Date(), published: true }
    const saveSite = () => prisma.site.upsert({
      where: { userId: session.user.id },
      create: { userId: session.user.id, ...data },
      update: data,
    })
    if (username !== undefined) {
      const check = validateUsername(username)
      if (!check.ok) return NextResponse.json({ error: check.error }, { status: 409 })
      // Once a site has been public, people may have its address.
      const site = await prisma.site.findUnique({ where: { userId: session.user.id }, select: { publishedAt: true } })
      if (site?.publishedAt) {
        return NextResponse.json({ error: "Your page is already published, so its address cannot change." }, { status: 409 })
      }
      await prisma.$transaction([
        prisma.user.update({ where: { id: session.user.id }, data: { username } }),
        saveSite(),
      ])
      revalidatePath(`/s/${username}`)
    } else {
      await saveSite()
    }
    revalidatePath(`/s/${session.user.username}`)
    revalidatePath("/s/_custom")
    return NextResponse.json({ success: true })
  } catch (error) {
    if ((error as { code?: string }).code === "P2002") {
      return NextResponse.json({ error: "That address is already taken. Try another one." }, { status: 409 })
    }
    return requestError(error, "Failed to complete onboarding. Please try again.")
  }
}
