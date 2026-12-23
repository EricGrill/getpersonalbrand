import { getServerSession } from "next-auth"
import { notFound } from "next/navigation"
import { NextResponse } from "next/server"
import { z } from "zod"
import { authOptions } from "./auth"
import { envSchema } from "./env"
import { prisma } from "./prisma"

export type Admin = { id: string; email: string }

/** Lower-cased addresses from ADMIN_EMAILS. Unset or empty means nobody is an admin. */
export function adminEmails(): string[] {
  return envSchema.shape.ADMIN_EMAILS.parse(process.env.ADMIN_EMAILS)
}

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false
  const list = adminEmails()
  return list.length > 0 && list.includes(email.trim().toLowerCase())
}

/**
 * The signed-in admin, or null. The user row is re-read on every call so a removed
 * address, an unverified email or a disabled account loses access at once.
 */
export async function currentAdmin(): Promise<Admin | null> {
  if (adminEmails().length === 0) return null
  const session = await getServerSession(authOptions)
  const userId = session?.user?.id
  if (!userId) return null
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, emailVerified: true, disabledAt: true },
  })
  if (!user || !user.emailVerified || user.disabledAt || !isAdminEmail(user.email)) return null
  return { id: user.id, email: user.email }
}

/** For admin pages: everyone who is not an admin gets the not-found page, never a redirect. */
export async function requireAdmin(): Promise<Admin> {
  const admin = await currentAdmin()
  if (!admin) notFound()
  return admin
}

export const ADMIN_NOT_FOUND = () => NextResponse.json({ error: "Not found" }, { status: 404 })

/** Runs an admin API handler, answering 404 for anyone who is not an admin. */
export async function withAdmin(handler: (admin: Admin) => Promise<Response>): Promise<Response> {
  let admin: Admin | null
  try {
    admin = await currentAdmin()
  } catch (error) {
    console.error("Admin check failed:", error instanceof Error ? error.message : "unknown error")
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
  if (!admin) return ADMIN_NOT_FOUND()
  try {
    return await handler(admin)
  } catch (error) {
    console.error("Admin action failed:", error instanceof Error ? error.message : "unknown error")
    return NextResponse.json({ error: "Admin action failed" }, { status: 500 })
  }
}

/** One structured server-log line per admin action. Free text (reasons, notes) is not logged. */
export function logAdminAction(admin: Admin, action: string, target: { type: string; id: string }) {
  console.info(
    `[admin] ${JSON.stringify({ action, adminId: admin.id, targetType: target.type, targetId: target.id, at: new Date().toISOString() })}`,
  )
}

export async function readJson(req: Request): Promise<unknown> {
  return req.json().catch(() => null)
}

/* ---------- Actions ---------- */

const note = (max: number) =>
  z.string().trim().min(1).max(max).refine((value) => !value.includes("\u0000"), "Invalid characters")

export const suspendSchema = z.strictObject({ reason: note(500) })
export const resolveSchema = z.strictObject({ note: note(2000) })

/** Each returns false when the target does not exist. */
export async function suspendSite(siteId: string, reason: string): Promise<boolean> {
  const result = await prisma.site.updateMany({
    where: { id: siteId },
    data: { suspendedAt: new Date(), suspendedReason: reason },
  })
  return result.count > 0
}

export async function unsuspendSite(siteId: string): Promise<boolean> {
  const result = await prisma.site.updateMany({
    where: { id: siteId },
    data: { suspendedAt: null, suspendedReason: null },
  })
  return result.count > 0
}

export async function disableUser(userId: string): Promise<boolean> {
  const result = await prisma.user.updateMany({ where: { id: userId }, data: { disabledAt: new Date() } })
  return result.count > 0
}

export async function resolveReport(reportId: string, resolution: string): Promise<boolean> {
  const result = await prisma.abuseReport.updateMany({
    where: { id: reportId },
    data: { resolvedAt: new Date(), resolution },
  })
  return result.count > 0
}

/* ---------- Review queue ---------- */

const siteSummary = {
  id: true,
  published: true,
  suspendedAt: true,
  suspendedReason: true,
  createdAt: true,
  user: { select: { id: true, username: true, email: true, disabledAt: true } },
} as const

export async function countRecentContactNoticeProblems(now = new Date()) {
  const createdAt = { gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) }
  const [failed, skipped] = await Promise.all([
    prisma.contactMessage.count({ where: { noticeStatus: "failed", createdAt } }),
    prisma.contactMessage.count({ where: { noticeStatus: "skipped", createdAt } }),
  ])
  return { failed, skipped }
}

export function listOpenReports() {
  return prisma.abuseReport.findMany({
    where: { resolvedAt: null },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: 200,
    select: {
      id: true,
      reason: true,
      details: true,
      reporterEmail: true,
      createdAt: true,
      site: { select: siteSummary },
    },
  })
}

export function listNewestSites(take = 25) {
  return prisma.site.findMany({ orderBy: [{ createdAt: "desc" }, { id: "desc" }], take, select: siteSummary })
}

export function searchSites(query: string) {
  const q = query.trim().slice(0, 254)
  if (!q) return Promise.resolve([])
  return prisma.site.findMany({
    where: {
      OR: [
        { user: { username: { contains: q, mode: "insensitive" } } },
        { user: { email: { contains: q, mode: "insensitive" } } },
      ],
    },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: 50,
    select: siteSummary,
  })
}
