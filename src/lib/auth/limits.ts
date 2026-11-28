import { createHash } from "node:crypto"
import { prisma } from "@/lib/prisma"
import { clientIp, rateLimit } from "@/lib/rate-limit"

export const RATE_LIMIT_MESSAGE = "Too many attempts. Please try again in 15 minutes."

type Action = "login" | "register" | "forgot-password" | "resend-verification" | "reset-password" | "verify-email"

const limits: Record<Action, { ip: number; email: number }> = {
  login: { ip: 30, email: 5 },
  register: { ip: 10, email: 5 },
  "forgot-password": { ip: 10, email: 3 },
  "resend-verification": { ip: 10, email: 3 },
  "reset-password": { ip: 30, email: 5 },
  "verify-email": { ip: 30, email: 5 },
}

async function withinWindow(key: string, limit: number) {
  // Shared atomic counters use one-second buckets. Sum the last 15 minutes so
  // crossing a fixed UTC boundary cannot grant another batch of attempts.
  const result = await rateLimit({ key, limit, windowSeconds: 1 })
  if (!result.ok) return false
  const oldest = new Date(Math.floor((Date.now() - 15 * 60 * 1000) / 1000) * 1000)
  const total = await prisma.rateLimit.aggregate({
    where: { key, windowStart: { gte: oldest } },
    _sum: { count: true },
  })
  return (total._sum.count ?? 0) <= limit
}

export async function allowAuthAttempt(action: Action, headers: Headers, email?: string) {
  if (!await withinWindow(`auth:${action}:ip:${clientIp(headers)}`, limits[action].ip)) return false
  if (!email) return true

  const emailKey = createHash("sha256").update(email).digest("hex")
  return withinWindow(`auth:${action}:email:${emailKey}`, limits[action].email)
}
