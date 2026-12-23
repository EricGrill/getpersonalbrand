import { timingSafeEqual } from "node:crypto"
import { prisma } from "../prisma"

export const ANALYTICS_RETENTION_MONTHS = 13
// Longer than the longest rate-limit window in the app (24 hours), so no live window is removed.
export const RATE_LIMIT_RETENTION_MS = 48 * 60 * 60 * 1000

export function analyticsCutoff(now: Date = new Date()): Date {
  const cutoff = new Date(now)
  const day = cutoff.getUTCDate()
  cutoff.setUTCDate(1)
  cutoff.setUTCMonth(cutoff.getUTCMonth() - ANALYTICS_RETENTION_MONTHS)
  const lastDay = new Date(Date.UTC(cutoff.getUTCFullYear(), cutoff.getUTCMonth() + 1, 0)).getUTCDate()
  cutoff.setUTCDate(Math.min(day, lastDay))
  return cutoff
}

/** Manual requests require `Authorization: Bearer $CRON_SECRET`. Without a secret the route is disabled. */
export function cronAuthorized(authorization: string | null, secret: string | undefined): boolean {
  if (!secret) return false
  const expected = Buffer.from(`Bearer ${secret}`)
  const actual = Buffer.from(authorization ?? "")
  return actual.length === expected.length && timingSafeEqual(actual, expected)
}

export async function pruneAnalytics(now: Date = new Date()) {
  const [events, marketingEvents, rateLimits] = await Promise.all([
    prisma.analyticsEvent.deleteMany({ where: { timestamp: { lt: analyticsCutoff(now) } } }),
    prisma.marketingAnalyticsEvent.deleteMany({ where: { timestamp: { lt: analyticsCutoff(now) } } }),
    prisma.rateLimit.deleteMany({ where: { windowStart: { lt: new Date(now.getTime() - RATE_LIMIT_RETENTION_MS) } } }),
  ])
  return { deletedEvents: events.count, deletedMarketingEvents: marketingEvents.count, deletedRateLimits: rateLimits.count }
}
