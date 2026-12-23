import { createHash } from "node:crypto"
import { z } from "zod"
import { prisma } from "../prisma"
import { clientIp, rateLimit } from "../rate-limit"

export const TRACK_IP_SITE_LIMIT = 60
export const TRACK_IP_SITE_WINDOW_SECONDS = 60
export const TRACK_MAX_BODY_BYTES = 4 * 1024

/** The tracking contract from docs/ARCHITECTURE.md. Unknown keys are ignored. */
export const trackRequestSchema = z
  .object({
    siteId: z.string().trim().min(1).max(64),
    eventType: z.enum(["page_view", "link_click"]),
    linkId: z.string().trim().min(1).max(128).nullish(),
    referrer: z.string().max(2048).nullish(),
  })
  .refine((event) => event.eventType !== "link_click" || !!event.linkId, {
    message: "link_click needs a linkId",
    path: ["linkId"],
  })

export type TrackRequest = z.infer<typeof trackRequestSchema>

export type TrackResult =
  | { status: 202; body: { success: true } }
  | { status: 400 | 404 | 413 | 429; body: { error: string } }

const ACCEPTED: TrackResult = { status: 202, body: { success: true } }

// Crawlers, link unfurlers, monitors, headless browsers and HTTP libraries.
const BOT_PATTERN =
  /bot\b|bot[/;-]|crawl|spider|slurp|scrape|monitor|preview|facebookexternalhit|embedly|whatsapp|telegram|discord|skype|bingpreview|lighthouse|pagespeed|gtmetrix|pingdom|uptime|headless|phantomjs|puppeteer|playwright|selenium|curl\/|wget\/|python-|python\/|httpx|aiohttp|go-http-client|java\/|okhttp|axios\/|node-fetch|undici|libwww|postman|insomnia/i

export function isBot(userAgent: string | null | undefined): boolean {
  const ua = userAgent?.trim() ?? ""
  return ua.length === 0 || BOT_PATTERN.test(ua)
}

export function deviceType(userAgent: string | null | undefined): string {
  const ua = userAgent ?? ""
  if (/ipad|tablet|kindle|silk|playbook|(android(?!.*mobile))/i.test(ua)) return "tablet"
  if (/mobi|iphone|ipod|android|blackberry|opera mini|iemobile/i.test(ua)) return "mobile"
  return ua ? "desktop" : "unknown"
}

/** Vercel sets x-vercel-ip-country to an ISO 3166-1 alpha-2 code. Anything else is dropped. */
export function countryFromHeaders(headers: Pick<Headers, "get">): string | null {
  const raw = headers.get("x-vercel-ip-country")?.trim().toUpperCase()
  return raw && /^[A-Z]{2}$/.test(raw) && raw !== "XX" ? raw : null
}

/** Keep only the referrer's host so no path, query or fragment is stored. */
export function referrerHost(referrer: string | null | undefined): string | null {
  if (!referrer) return null
  try {
    const url = new URL(referrer)
    if (url.protocol !== "http:" && url.protocol !== "https:") return null
    const host = url.hostname.toLowerCase().replace(/^www\./, "")
    return host || null
  } catch {
    return null
  }
}

/** ANALYTICS_SALT keeps hashes from being reversed by guessing IPs; NEXTAUTH_SECRET is the fallback. */
export function analyticsSalt(): string {
  return process.env.ANALYTICS_SALT?.trim() || process.env.NEXTAUTH_SECRET?.trim() || ""
}

/** One visitor per site per UTC day. Rotates daily, so visitors cannot be followed across days. */
export function visitorHash(input: { ip: string; userAgent: string; siteId: string; now: Date; salt: string }): string {
  const day = input.now.toISOString().slice(0, 10)
  return createHash("sha256")
    .update([input.ip, input.userAgent, input.siteId, day, input.salt].join("\u0000"))
    .digest("hex")
}

/** Rate-limit key for one IP on one site. The IP is hashed with the salt so the RateLimit table never holds it. */
export function rateLimitKey(input: { ip: string; siteId: string; salt: string }): string {
  const digest = createHash("sha256")
    .update(["rate-limit", input.ip, input.siteId, input.salt].join("\u0000"))
    .digest("hex")
  return `analytics:${input.siteId}:${digest}`
}

/** Link ids from the links blocks of a published snapshot (array of blocks or `{ blocks }`). */
export function contentLinks(publishedContent: unknown): Map<string, { label: string; url: string }> {
  const links = new Map<string, { label: string; url: string }>()
  const blocks = Array.isArray(publishedContent)
    ? publishedContent
    : publishedContent && typeof publishedContent === "object" && Array.isArray((publishedContent as { blocks?: unknown }).blocks)
      ? (publishedContent as { blocks: unknown[] }).blocks
      : []
  for (const block of blocks) {
    if (!block || typeof block !== "object") continue
    const { type, data } = block as { type?: unknown; data?: unknown }
    if (type !== "links" || !data || typeof data !== "object") continue
    const items = (data as { links?: unknown }).links
    if (!Array.isArray(items)) continue
    for (const item of items) {
      if (!item || typeof item !== "object") continue
      const { id, label, url } = item as { id?: unknown; label?: unknown; url?: unknown }
      if (typeof id !== "string" || !id) continue
      links.set(id, { label: typeof label === "string" ? label : "", url: typeof url === "string" ? url : "" })
    }
  }
  return links
}

export async function readJsonBody(req: Request): Promise<{ ok: true; body: unknown } | { ok: false; status: 400 | 413 }> {
  const declared = Number(req.headers.get("content-length") ?? "0")
  if (Number.isFinite(declared) && declared > TRACK_MAX_BODY_BYTES) return { ok: false, status: 413 }
  let text: string
  try {
    text = await req.text()
  } catch {
    return { ok: false, status: 400 }
  }
  if (new TextEncoder().encode(text).byteLength > TRACK_MAX_BODY_BYTES) return { ok: false, status: 413 }
  try {
    return { ok: true, body: JSON.parse(text) }
  } catch {
    return { ok: false, status: 400 }
  }
}

const NOT_FOUND: TrackResult = { status: 404, body: { error: "Unknown site or link." } }

/**
 * Validates and stores one tracking event. Rejected events store nothing.
 * Bots are answered as accepted so they learn nothing, but are not stored.
 */
export async function handleTrackEvent(req: Request, now: Date = new Date()): Promise<TrackResult> {
  const read = await readJsonBody(req)
  if (!read.ok) {
    return read.status === 413
      ? { status: 413, body: { error: "Event is too large." } }
      : { status: 400, body: { error: "Invalid request." } }
  }

  const parsed = trackRequestSchema.safeParse(read.body)
  if (!parsed.success) return { status: 400, body: { error: "Invalid event." } }
  const event = parsed.data

  const userAgent = req.headers.get("user-agent") ?? ""
  if (isBot(userAgent)) return ACCEPTED

  const site = await prisma.site.findUnique({
    where: { id: event.siteId },
    select: { id: true, published: true, suspendedAt: true, publishedContent: true, user: { select: { disabledAt: true } } },
  })
  if (!site || !site.published || site.suspendedAt || site.user.disabledAt) return NOT_FOUND
  if (event.eventType === "link_click" && !contentLinks(site.publishedContent).has(event.linkId!)) return NOT_FOUND

  const ip = clientIp(req.headers)
  const salt = analyticsSalt()
  const key = rateLimitKey({ ip, siteId: site.id, salt })
  // Match the auth limiter's one-second buckets. Include the entire oldest
  // bucket and any newer concurrent attempt so rounding and out-of-order
  // completion cannot admit extra attempts across a minute boundary.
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

  await prisma.analyticsEvent.create({
    data: {
      siteId: site.id,
      eventType: event.eventType,
      linkId: event.eventType === "link_click" ? event.linkId! : null,
      referrer: referrerHost(event.referrer),
      country: countryFromHeaders(req.headers),
      deviceType: deviceType(userAgent),
      visitorHash: visitorHash({ ip, userAgent, siteId: site.id, now, salt }),
      timestamp: now,
    },
  })

  return ACCEPTED
}
