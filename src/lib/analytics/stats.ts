import { Prisma } from "@prisma/client"
import { prisma } from "@/lib/prisma"
import { linksInContent, utcDay } from "./ingest"

export const STATS_RANGES = [7, 30, 90] as const
export type StatsRange = (typeof STATS_RANGES)[number]
export const TOP_LIMIT = 10

export function parseRange(value: string | null | undefined): StatsRange | null {
  if (value === null || value === undefined || value === "") return 30
  const days = Number(value)
  return (STATS_RANGES as readonly number[]).includes(days) ? (days as StatsRange) : null
}

export interface SiteStats {
  range: { days: StatsRange; from: string; to: string }
  totals: { views: number; uniqueVisitors: number; clicks: number }
  topReferrer: { source: string; count: number } | null
  timeSeries: { date: string; views: number; visitors: number }[]
  referrers: { source: string; count: number }[]
  topLinks: { linkId: string; label: string | null; url: string | null; clicks: number }[]
  devices: { device: string; count: number }[]
  countries: { country: string; count: number }[]
}

/** The range covers whole UTC days: today plus the previous `days - 1` days. */
export function rangeStart(days: StatsRange, now: Date): Date {
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()))
  start.setUTCDate(start.getUTCDate() - (days - 1))
  return start
}

const num = (value: bigint | number | null | undefined) => Number(value ?? 0)

type LinkSources = { content: unknown; publishedContent: unknown }

/**
 * All numbers come from SQL aggregates; no event rows are read into memory. Unique
 * visitors counts distinct daily visitor hashes, so one person on two days counts twice.
 */
export async function getSiteStats(site: { id: string } & LinkSources, days: StatsRange, now = new Date()): Promise<SiteStats> {
  const from = rangeStart(days, now)
  const where = Prisma.sql`"siteId" = ${site.id} AND "timestamp" >= ${from}`
  // Legacy rows stored the whole referrer URL; new rows store only the host.
  const referrerSource = Prisma.sql`COALESCE(lower(substring("referrer" from '^[A-Za-z][A-Za-z0-9+.-]*://([^/:?#]+)')), NULLIF("referrer", ''), 'Direct')`

  const [totals, perDay, referrers, links, devices, countries] = await Promise.all([
    prisma.$queryRaw<{ views: bigint; visitors: bigint; clicks: bigint }[]>`
      SELECT
        COUNT(*) FILTER (WHERE "eventType" = 'page_view') AS views,
        COUNT(DISTINCT "visitorHash") FILTER (WHERE "eventType" = 'page_view') AS visitors,
        COUNT(*) FILTER (WHERE "eventType" = 'link_click') AS clicks
      FROM "AnalyticsEvent" WHERE ${where}`,
    prisma.$queryRaw<{ day: string; views: bigint; visitors: bigint }[]>`
      SELECT to_char(date_trunc('day', "timestamp"), 'YYYY-MM-DD') AS day,
        COUNT(*) AS views, COUNT(DISTINCT "visitorHash") AS visitors
      FROM "AnalyticsEvent" WHERE ${where} AND "eventType" = 'page_view'
      GROUP BY 1`,
    prisma.$queryRaw<{ source: string; count: bigint }[]>`
      SELECT ${referrerSource} AS source, COUNT(*) AS count
      FROM "AnalyticsEvent" WHERE ${where} AND "eventType" = 'page_view'
      GROUP BY 1 ORDER BY count DESC, source ASC LIMIT ${TOP_LIMIT}`,
    prisma.$queryRaw<{ linkId: string; count: bigint }[]>`
      SELECT "linkId", COUNT(*) AS count
      FROM "AnalyticsEvent" WHERE ${where} AND "eventType" = 'link_click' AND "linkId" IS NOT NULL
      GROUP BY 1 ORDER BY count DESC, "linkId" ASC LIMIT ${TOP_LIMIT}`,
    prisma.$queryRaw<{ device: string; count: bigint }[]>`
      SELECT COALESCE("deviceType", 'unknown') AS device, COUNT(*) AS count
      FROM "AnalyticsEvent" WHERE ${where} AND "eventType" = 'page_view'
      GROUP BY 1 ORDER BY count DESC, device ASC`,
    prisma.$queryRaw<{ country: string; count: bigint }[]>`
      SELECT COALESCE("country", 'Unknown') AS country, COUNT(*) AS count
      FROM "AnalyticsEvent" WHERE ${where} AND "eventType" = 'page_view'
      GROUP BY 1 ORDER BY count DESC, country ASC LIMIT ${TOP_LIMIT}`,
  ])

  const byDay = new Map(perDay.map((row) => [row.day, row]))
  const timeSeries: SiteStats["timeSeries"] = []
  for (let i = 0; i < days; i++) {
    const date = new Date(from)
    date.setUTCDate(from.getUTCDate() + i)
    const key = utcDay(date)
    const row = byDay.get(key)
    timeSeries.push({ date: key, views: num(row?.views), visitors: num(row?.visitors) })
  }

  // Published labels win; the draft covers links removed from the published page.
  const labels = new Map<string, { label: string; url: string }>()
  for (const source of [site.content, site.publishedContent]) {
    for (const link of linksInContent(source)) labels.set(link.id, { label: link.label, url: link.url })
  }

  const referrerRows = referrers.map((row) => ({ source: row.source, count: num(row.count) }))
  const row = totals[0]
  return {
    range: { days, from: from.toISOString(), to: now.toISOString() },
    totals: { views: num(row?.views), uniqueVisitors: num(row?.visitors), clicks: num(row?.clicks) },
    topReferrer: referrerRows.find((r) => r.source !== "Direct") ?? null,
    timeSeries,
    referrers: referrerRows,
    topLinks: links.map((link) => {
      const info = labels.get(link.linkId)
      return { linkId: link.linkId, label: info?.label || null, url: info?.url || null, clicks: num(link.count) }
    }),
    devices: devices.map((d) => ({ device: d.device, count: num(d.count) })),
    countries: countries.map((c) => ({ country: c.country, count: num(c.count) })),
  }
}
