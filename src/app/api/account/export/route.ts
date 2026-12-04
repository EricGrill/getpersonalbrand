import { prisma } from "@/lib/prisma"
import { accountFailure, AccountError, requireUserId } from "../http"

export async function GET() {
  try {
    const userId = await requireUserId()
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        site: {
          include: {
            domains: { orderBy: { createdAt: "asc" } },
            contactMessages: { orderBy: { createdAt: "asc" } },
          },
        },
      },
    })
    if (!user) throw new AccountError("Unauthorized", 401)

    const payload = {
      profile: {
        id: user.id,
        email: user.email,
        name: user.name,
        username: user.username,
        image: user.image,
        emailVerified: user.emailVerified,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
      site: user.site ? {
        id: user.site.id,
        content: user.site.content,
        theme: user.site.theme,
        published: user.site.published,
        publishedContent: user.site.publishedContent,
        publishedTheme: user.site.publishedTheme,
        publishedAt: user.site.publishedAt,
      } : null,
      domains: (user.site?.domains ?? []).map((domain) => ({
        id: domain.id,
        domain: domain.domain,
        status: domain.status,
        verifiedAt: domain.verifiedAt,
        createdAt: domain.createdAt,
      })),
      messages: (user.site?.contactMessages ?? []).map((message) => ({
        id: message.id,
        name: message.name,
        email: message.email,
        message: message.message,
        createdAt: message.createdAt,
        readAt: message.readAt,
      })),
    }

    return new Response(JSON.stringify(payload, null, 2), {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": 'attachment; filename="getpersonalbrand-data.json"',
        "Cache-Control": "no-store",
      },
    })
  } catch (error) {
    return accountFailure(error)
  }
}
