import { prisma } from "../prisma"
import { clientIp, rateLimit } from "../rate-limit"
import { marketingTrackRequestSchema } from "./marketing-contract"
import {
  TRACK_IP_SITE_LIMIT,
  TRACK_IP_SITE_WINDOW_SECONDS,
  analyticsSalt,
  countryFromHeaders,
  deviceType,
  isBot,
  rateLimitKey,
  readJsonBody,
  referrerHost,
  visitorHash,
} from "./ingest"

export const MARKETING_ANALYTICS_ID = "marketing"

export type MarketingTrackResult =
  | { status: 202; body: { success: true } }
  | { status: 400 | 413 | 429; body: { error: string } }

const ACCEPTED: MarketingTrackResult = { status: 202, body: { success: true } }

export async function handleMarketingTrackEvent(req: Request, now: Date = new Date(), userId: string | null = null): Promise<MarketingTrackResult> {
  const read = await readJsonBody(req)
  if (!read.ok) {
    return read.status === 413
      ? { status: 413, body: { error: "Event is too large." } }
      : { status: 400, body: { error: "Invalid request." } }
  }

  const parsed = marketingTrackRequestSchema.safeParse(read.body)
  if (!parsed.success) return { status: 400, body: { error: "Invalid event." } }
  const event = parsed.data
  const userAgent = req.headers.get("user-agent") ?? ""
  if (isBot(userAgent)) return ACCEPTED

  const ip = clientIp(req.headers)
  const salt = analyticsSalt()
  const key = rateLimitKey({ ip, siteId: MARKETING_ANALYTICS_ID, salt })
  const limit = await rateLimit({ key, limit: TRACK_IP_SITE_LIMIT, windowSeconds: 1, now })
  if (!limit.ok) return { status: 429, body: { error: "Too many events." } }
  const oldest = new Date(Math.floor(now.getTime() / 1000 - TRACK_IP_SITE_WINDOW_SECONDS) * 1000)
  const recent = await prisma.rateLimit.aggregate({
    where: { key, windowStart: { gte: oldest } },
    _sum: { count: true },
  })
  if ((recent._sum.count ?? 0) > TRACK_IP_SITE_LIMIT) {
    return { status: 429, body: { error: "Too many events." } }
  }

  const isResumeLinkEvent = event.eventType === "resume_link_impression" || event.eventType === "resume_link_click"

  await prisma.marketingAnalyticsEvent.create({
    data: {
      path: event.path,
      eventType: event.eventType,
      referrer: referrerHost(event.referrer),
      country: countryFromHeaders(req.headers),
      deviceType: deviceType(userAgent),
      visitorHash: isResumeLinkEvent ? null : visitorHash({ ip, userAgent, siteId: MARKETING_ANALYTICS_ID, now, salt }),
      userId: isResumeLinkEvent ? userId : null,
      timestamp: now,
    },
  })

  return ACCEPTED
}
