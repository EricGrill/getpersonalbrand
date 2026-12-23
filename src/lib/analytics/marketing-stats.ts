import { prisma } from "../prisma"
import { statsWindow, type StatsRange } from "./stats"

export interface MarketingStats {
  days: StatsRange
  totals: { views: number; uniqueVisitors: number; builderStarts: number; signups: number }
  timeSeries: { date: string; views: number; uniqueVisitors: number; builderStarts: number; signups: number }[]
  pages: { path: string; views: number }[]
  referrers: { source: string; views: number }[]
  resumeLink: { ownersSeen: number; ownersClicked: number; clickThroughRate: number }
}

type CountRow = { key: string | null; count: bigint }
const DAY_MS = 24 * 60 * 60 * 1000

export async function getMarketingStats(days: StatsRange, now: Date = new Date()): Promise<MarketingStats> {
  const { start, end } = statsWindow(days, now)
  const utcStart = start.toISOString().slice(0, -1)
  const utcEnd = end.toISOString().slice(0, -1)

  const [totalsRows, dailyRows, pageRows, referrerRows] = await Promise.all([
    prisma.$queryRaw<{ views: bigint; visitors: bigint; builderStarts: bigint; signups: bigint; resumeLinkOwnersSeen: bigint; resumeLinkOwnersClicked: bigint }[]>`
      SELECT
        COUNT(*) FILTER (WHERE "eventType" = 'page_view') AS "views",
        COUNT(DISTINCT "visitorHash") FILTER (WHERE "eventType" = 'page_view') AS "visitors",
        COUNT(*) FILTER (WHERE "eventType" = 'builder_start') AS "builderStarts",
        COUNT(*) FILTER (WHERE "eventType" = 'signup') AS "signups",
        COUNT(DISTINCT "userId") FILTER (WHERE "eventType" = 'resume_link_impression') AS "resumeLinkOwnersSeen",
        COUNT(DISTINCT "userId") FILTER (
          WHERE "eventType" = 'resume_link_click'
          AND "userId" IN (
            SELECT "userId"
            FROM "MarketingAnalyticsEvent"
            WHERE "eventType" = 'resume_link_impression'
              AND "timestamp" >= ${utcStart}::timestamp AND "timestamp" < ${utcEnd}::timestamp
          )
        ) AS "resumeLinkOwnersClicked"
      FROM "MarketingAnalyticsEvent"
      WHERE "timestamp" >= ${utcStart}::timestamp AND "timestamp" < ${utcEnd}::timestamp
    `,
    prisma.$queryRaw<{ day: string; views: bigint; visitors: bigint; builderStarts: bigint; signups: bigint }[]>`
      SELECT
        to_char(date_trunc('day', "timestamp"), 'YYYY-MM-DD') AS "day",
        COUNT(*) FILTER (WHERE "eventType" = 'page_view') AS "views",
        COUNT(DISTINCT "visitorHash") FILTER (WHERE "eventType" = 'page_view') AS "visitors",
        COUNT(*) FILTER (WHERE "eventType" = 'builder_start') AS "builderStarts",
        COUNT(*) FILTER (WHERE "eventType" = 'signup') AS "signups"
      FROM "MarketingAnalyticsEvent"
      WHERE "timestamp" >= ${utcStart}::timestamp AND "timestamp" < ${utcEnd}::timestamp
      GROUP BY 1
    `,
    prisma.$queryRaw<CountRow[]>`
      SELECT "path" AS "key", COUNT(*) AS "count"
      FROM "MarketingAnalyticsEvent"
      WHERE "eventType" = 'page_view'
        AND "timestamp" >= ${utcStart}::timestamp AND "timestamp" < ${utcEnd}::timestamp
      GROUP BY "path"
      ORDER BY "count" DESC, "path" ASC
    `,
    prisma.$queryRaw<CountRow[]>`
      SELECT "referrer" AS "key", COUNT(*) AS "count"
      FROM "MarketingAnalyticsEvent"
      WHERE "eventType" = 'page_view'
        AND "timestamp" >= ${utcStart}::timestamp AND "timestamp" < ${utcEnd}::timestamp
      GROUP BY "referrer"
      ORDER BY "count" DESC, "referrer" ASC NULLS FIRST
      LIMIT 10
    `,
  ])

  const totals = totalsRows[0]
  const resumeLinkOwnersSeen = Number(totals?.resumeLinkOwnersSeen ?? 0)
  const resumeLinkOwnersClicked = Number(totals?.resumeLinkOwnersClicked ?? 0)
  const daily = new Map(dailyRows.map((row) => [row.day, row]))
  const timeSeries: MarketingStats["timeSeries"] = []
  for (let t = start.getTime(); t < end.getTime(); t += DAY_MS) {
    const date = new Date(t).toISOString().slice(0, 10)
    const row = daily.get(date)
    timeSeries.push({
      date,
      views: Number(row?.views ?? 0),
      uniqueVisitors: Number(row?.visitors ?? 0),
      builderStarts: Number(row?.builderStarts ?? 0),
      signups: Number(row?.signups ?? 0),
    })
  }

  return {
    days,
    totals: {
      views: Number(totals?.views ?? 0),
      uniqueVisitors: Number(totals?.visitors ?? 0),
      builderStarts: Number(totals?.builderStarts ?? 0),
      signups: Number(totals?.signups ?? 0),
    },
    timeSeries,
    pages: pageRows.map((row) => ({ path: row.key ?? "/", views: Number(row.count) })),
    referrers: referrerRows.map((row) => ({ source: row.key ?? "Direct", views: Number(row.count) })),
    resumeLink: {
      ownersSeen: resumeLinkOwnersSeen,
      ownersClicked: resumeLinkOwnersClicked,
      clickThroughRate: resumeLinkOwnersSeen === 0 ? 0 : resumeLinkOwnersClicked / resumeLinkOwnersSeen,
    },
  }
}
