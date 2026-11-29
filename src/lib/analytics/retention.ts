import { timingSafeEqual } from "node:crypto"
import { prisma } from "@/lib/prisma"

export const EVENT_RETENTION_MONTHS = 13
/** The longest RateLimit window in the app is 24 hours (contact form, per site). */
export const RATE_LIMIT_RETENTION_HOURS = 48

export function eventCutoff(now: Date): Date {
  const cutoff = new Date(now)
  cutoff.setUTCMonth(cutoff.getUTCMonth() - EVENT_RETENTION_MONTHS)
  return cutoff
}

export function rateLimitCutoff(now: Date): Date {
  return new Date(now.getTime() - RATE_LIMIT_RETENTION_HOURS * 60 * 60 * 1000)
}

/** Vercel Cron sends `Authorization: Bearer <CRON_SECRET>`. */
export function cronAuthorized(authorization: string | null, secret: string | undefined): boolean {
  if (!secret || !authorization) return false
  const expected = Buffer.from(`Bearer ${secret}`)
  const actual = Buffer.from(authorization)
  return actual.length === expected.length && timingSafeEqual(actual, expected)
}

export async function pruneAnalytics(now = new Date()) {
  const [events, rateLimits] = await Promise.all([
    prisma.analyticsEvent.deleteMany({ where: { timestamp: { lt: eventCutoff(now) } } }),
    prisma.rateLimit.deleteMany({ where: { windowStart: { lt: rateLimitCutoff(now) } } }),
  ])
  return { events: events.count, rateLimits: rateLimits.count }
}
