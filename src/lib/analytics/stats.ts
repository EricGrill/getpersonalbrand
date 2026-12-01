import { Prisma } from "@prisma/client"
import { prisma } from "../prisma"
import { contentLinks } from "./ingest"

export const STATS_RANGES = [7, 30, 90] as const
export type StatsRange = (typeof STATS_RANGES)[number]

const TOP_LIMIT = 10
const DAY_MS = 24 * 60 * 60 * 1000

export function parseRange(value: string | null | undefined): StatsRange | null {
  if (value === null || value === undefined || value === "") return 30
  const days = Number(value)
  return (STATS_RANGES as readonly number[]).includes(days) ? (days as StatsRange) : null
}

/** The last `days` UTC calendar days, today included: [start, end). */
export function statsWindow(days: StatsRange, now: Date = new Date()) {
  const todayStart = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  return { start: new Date(todayStart - (days - 1) * DAY_MS), end: new Date(todayStart + DAY_MS) }
}

export interface SiteStats {
  days: StatsRange
  totals: { views: number; uniqueVisitors: number; clicks: number }
  timeSeries: { date: string; views: number; uniqueVisitors: number; clicks: number }[]
  referrers: { source: string; count: number }[]
  topLinks: { linkId: string; label: string; url: string; clicks: number }[]
  devices: { device: string; count: number }[]
  countries: { country: string; count: number }[]
}

type CountRow = { key: string | null; count: bigint }

// Identifiers cannot be bound as parameters, so only these columns are allowed.
const GROUP_COLUMNS = {
  linkId: Prisma.raw('"linkId"'),
  deviceType: Prisma.raw('"deviceType"'),
  country: Prisma.raw('"country"'),
} as const

function topBy(siteId: string, start: string, end: string, column: keyof typeof GROUP_COLUMNS, eventType: string, limit?: number) {
  const col = GROUP_COLUMNS[column]
  const take = limit ? Prisma.sql`LIMIT ${limit}` : Prisma.empty
  return prisma.$queryRaw<CountRow[]>`
    SELECT ${col} AS "key", COUNT(*) AS "count"
    FROM "AnalyticsEvent"
    WHERE "siteId" = ${siteId} AND "eventType" = ${eventType}
      AND "timestamp" >= ${start}::timestamp AND "timestamp" < ${end}::timestamp
    GROUP BY ${col}
    ORDER BY "count" DESC, ${col} ASC NULLS FIRST
    ${take}
  `
}

/**
 * Every number is computed by PostgreSQL; only aggregate rows (at most one per day
 * or per top-N key) reach the application. Unique visitors count distinct daily
 * visitor hashes, so one person visiting on two days counts twice.
 */
export async function getSiteStats(siteId: string, days: StatsRange, now: Date = new Date()): Promise<SiteStats> {
  const { start, end } = statsWindow(days, now)
  // Prisma's timestamp columns are UTC wall-clock values. Pass ISO text
  // without an offset and cast explicitly; a timestamptz cast can apply the
  // database session's timezone before comparison.
  const utcStart = start.toISOString().slice(0, -1)
  const utcEnd = end.toISOString().slice(0, -1)

  const [totalsRows, dailyRows, referrerRows, linkRows, deviceRows, countryRows, site] = await Promise.all([
    prisma.$queryRaw<{ views: bigint; visitors: bigint; clicks: bigint }[]>`
      SELECT
        COUNT(*) FILTER (WHERE "eventType" = 'page_view') AS "views",
        COUNT(DISTINCT "visitorHash") FILTER (WHERE "eventType" = 'page_view') AS "visitors",
        COUNT(*) FILTER (WHERE "eventType" = 'link_click') AS "clicks"
      FROM "AnalyticsEvent"
      WHERE "siteId" = ${siteId} AND "timestamp" >= ${utcStart}::timestamp AND "timestamp" < ${utcEnd}::timestamp
    `,
    prisma.$queryRaw<{ day: string; views: bigint; visitors: bigint; clicks: bigint }[]>`
      SELECT
        to_char(date_trunc('day', "timestamp"), 'YYYY-MM-DD') AS "day",
        COUNT(*) FILTER (WHERE "eventType" = 'page_view') AS "views",
        COUNT(DISTINCT "visitorHash") FILTER (WHERE "eventType" = 'page_view') AS "visitors",
        COUNT(*) FILTER (WHERE "eventType" = 'link_click') AS "clicks"
      FROM "AnalyticsEvent"
      WHERE "siteId" = ${siteId} AND "timestamp" >= ${utcStart}::timestamp AND "timestamp" < ${utcEnd}::timestamp
      GROUP BY 1
    `,
    // Normalize legacy URLs before grouping; raw paths, query strings,
    // fragments and credentials never leave the database. Unexpected legacy
    // formats are suppressed instead of being returned verbatim.
    prisma.$queryRaw<CountRow[]>`
      WITH normalized AS (
        SELECT CASE
          WHEN "referrer" IS NULL THEN NULL
          ELSE COALESCE(
            regexp_replace(
              lower(substring(btrim("referrer") FROM '^(?:[Hh][Tt][Tt][Pp][Ss]?://)?([A-Za-z0-9-]+(?:[.][A-Za-z0-9-]+)+)(?::[0-9]+)?(?:[/?#].*)?$')),
              '^www[.]', ''
            ),
            'Unknown'
          ) END AS "key"
        FROM "AnalyticsEvent"
        WHERE "siteId" = ${siteId} AND "eventType" = 'page_view'
          AND "timestamp" >= ${utcStart}::timestamp AND "timestamp" < ${utcEnd}::timestamp
      )
      SELECT "key", COUNT(*) AS "count"
      FROM normalized
      GROUP BY "key"
      ORDER BY "count" DESC, "key" ASC NULLS FIRST
      LIMIT ${TOP_LIMIT}
    `,
    topBy(siteId, utcStart, utcEnd, "linkId", "link_click", TOP_LIMIT),
    topBy(siteId, utcStart, utcEnd, "deviceType", "page_view"),
    topBy(siteId, utcStart, utcEnd, "country", "page_view", TOP_LIMIT),
    prisma.site.findUnique({ where: { id: siteId }, select: { publishedContent: true, content: true } }),
  ])

  const totals = totalsRows[0]
  const daily = new Map(dailyRows.map((row) => [row.day, row]))
  const timeSeries: SiteStats["timeSeries"] = []
  for (let t = start.getTime(); t < end.getTime(); t += DAY_MS) {
    const date = new Date(t).toISOString().slice(0, 10)
    const row = daily.get(date)
    timeSeries.push({
      date,
      views: Number(row?.views ?? 0),
      uniqueVisitors: Number(row?.visitors ?? 0),
      clicks: Number(row?.clicks ?? 0),
    })
  }

  // Labels come from the published snapshot, then the draft for links removed since.
  const published = contentLinks(site?.publishedContent)
  const draft = contentLinks(site?.content)

  return {
    days,
    totals: {
      views: Number(totals?.views ?? 0),
      uniqueVisitors: Number(totals?.visitors ?? 0),
      clicks: Number(totals?.clicks ?? 0),
    },
    timeSeries,
    referrers: referrerRows.map((row) => ({ source: row.key ?? "Direct", count: Number(row.count) })),
    topLinks: linkRows
      .filter((row) => row.key)
      .map((row) => {
        const link = published.get(row.key!) ?? draft.get(row.key!)
        return {
          linkId: row.key!,
          label: link?.label || (link ? "Untitled link" : "Removed link"),
          url: link?.url ?? "",
          clicks: Number(row.count),
        }
      }),
    devices: deviceRows.map((row) => ({ device: row.key ?? "unknown", count: Number(row.count) })),
    countries: countryRows.map((row) => ({ country: row.key ?? "Unknown", count: Number(row.count) })),
  }
}
