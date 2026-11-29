import { createHash } from "node:crypto"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { clientIp, rateLimit } from "@/lib/rate-limit"

/** Per IP and site: the 61st event inside one fixed minute window is dropped. */
export const TRACK_LIMIT = 60
export const TRACK_WINDOW_SECONDS = 60
export const TRACK_MAX_BODY_BYTES = 4 * 1024

export const EVENT_TYPES = ["page_view", "link_click"] as const
export type EventType = (typeof EVENT_TYPES)[number]

/** The tracking contract in docs/ARCHITECTURE.md: `{ siteId, eventType, linkId?, referrer? }`. */
export const trackRequestSchema = z
  .object({
    siteId: z.string().trim().min(1).max(64),
    eventType: z.enum(EVENT_TYPES),
    linkId: z.string().trim().min(1).max(128).nullish(),
    referrer: z.string().max(2048).nullish(),
  })
  .refine((body) => body.eventType !== "link_click" || !!body.linkId, {
    message: "link_click needs a linkId",
    path: ["linkId"],
  })

export type TrackRequest = z.infer<typeof trackRequestSchema>

export type TrackResult =
  | { status: 202; body: { ok: true }; stored: boolean; reason?: "bot" }
  | { status: 400 | 404 | 413 | 429; body: { error: string }; stored: false }

const ACCEPTED = (stored: boolean, reason?: "bot"): TrackResult => ({
  status: 202,
  body: { ok: true },
  stored,
  ...(reason ? { reason } : {}),
})

// Matched case-insensitively against the user agent. Tokens are plain substrings.
const BOT_TOKENS = [
  "bot", "crawl", "spider", "slurp", "headless", "lighthouse", "pagespeed", "prerender",
  "facebookexternalhit", "embedly", "quora link preview", "whatsapp/", "vkshare", "w3c_validator",
  "curl/", "wget/", "python-requests", "python-urllib", "aiohttp", "httpx", "go-http-client", "java/",
  "okhttp", "axios/", "node-fetch", "undici", "libwww", "httpclient", "scrapy", "phantomjs", "selenium",
  "puppeteer", "playwright", "uptime", "pingdom", "statuscake", "datadog", "postmanruntime", "insomnia",
  "ahrefs", "semrush", "mj12", "bingpreview", "gptbot", "chatgpt-user", "claude-web", "anthropic-ai",
  "perplexity", "bytespider", "ccbot", "google-inspectiontool", "feedfetcher", "mediapartners",
]

/** Known crawlers, previewers, monitors and scripted clients. A missing UA counts as a bot. */
export function isBot(userAgent: string | null | undefined): boolean {
  const ua = userAgent?.trim()
  if (!ua || ua.length < 10) return true
  const lower = ua.toLowerCase()
  return BOT_TOKENS.some((token) => lower.includes(token))
}

export function deviceType(userAgent: string | null | undefined): "mobile" | "tablet" | "desktop" | "unknown" {
  if (!userAgent) return "unknown"
  if (/ipad|tablet|kindle|silk|playbook/i.test(userAgent)) return "tablet"
  if (/android/i.test(userAgent) && !/mobile/i.test(userAgent)) return "tablet"
  if (/mobi|iphone|ipod|android|windows phone/i.test(userAgent)) return "mobile"
  return "desktop"
}

/** Vercel's geo header only; it is an ISO 3166-1 alpha-2 code. Anything else is unknown. */
export function countryFromHeaders(headers: Pick<Headers, "get">): string | null {
  const raw = headers.get("x-vercel-ip-country")?.trim().toUpperCase()
  return raw && /^[A-Z]{2}$/.test(raw) && raw !== "XX" ? raw : null
}

/** Keep only the referrer's host. Paths and queries can carry personal data. */
export function referrerHost(referrer: string | null | undefined): string | null {
  if (!referrer) return null
  try {
    const url = new URL(referrer.trim())
    if (url.protocol !== "http:" && url.protocol !== "https:") return null
    const host = url.hostname.toLowerCase().replace(/\.$/, "")
    return host && host.length <= 253 ? host : null
  } catch {
    return null
  }
}

export function utcDay(date: Date): string {
  return date.toISOString().slice(0, 10)
}

function analyticsSalt(): string {
  const salt = process.env.ANALYTICS_SALT?.trim()
  if (salt) return salt
  // NEXTAUTH_SECRET is required by env.ts. Deriving from it keeps hashes unguessable
  // when ANALYTICS_SALT has not been set yet; setting ANALYTICS_SALT later rotates them.
  const secret = process.env.NEXTAUTH_SECRET?.trim()
  if (secret) return createHash("sha256").update(`gpb-analytics-salt:${secret}`).digest("hex")
  throw new Error("ANALYTICS_SALT or NEXTAUTH_SECRET must be set")
}

/**
 * Daily visitor id: SHA-256 of IP, user agent, site id, UTC date and salt. It changes
 * every UTC day and per site, so it cannot follow a visitor across days or sites.
 */
export function visitorHash(input: { ip: string; userAgent: string; siteId: string; date: Date; salt?: string }) {
  const salt = input.salt ?? analyticsSalt()
  return createHash("sha256")
    .update([input.ip, input.userAgent, input.siteId, utcDay(input.date), salt].join("\n"))
    .digest("hex")
}

/** Rate-limit key without the raw IP, so no IP address is stored anywhere. */
function rateLimitKey(ip: string, siteId: string): string {
  const ipHash = createHash("sha256").update(`${analyticsSalt()}\n${ip}`).digest("hex").slice(0, 32)
  return `analytics:${siteId}:${ipHash}`
}

type PublishedBlock = { type?: unknown; data?: unknown }

function blocksOf(content: unknown): PublishedBlock[] {
  if (Array.isArray(content)) return content as PublishedBlock[]
  if (content && typeof content === "object" && Array.isArray((content as { blocks?: unknown }).blocks)) {
    return (content as { blocks: PublishedBlock[] }).blocks
  }
  return []
}

export type LinkInfo = { id: string; label: string; url: string }

/** Every link in a links block, in page order. */
export function linksInContent(content: unknown): LinkInfo[] {
  const links: LinkInfo[] = []
  for (const block of blocksOf(content)) {
    if (!block || typeof block !== "object" || block.type !== "links") continue
    const items = (block.data as { links?: unknown } | null)?.links
    if (!Array.isArray(items)) continue
    for (const item of items) {
      if (!item || typeof item !== "object") continue
      const { id, label, url } = item as Record<string, unknown>
      if (typeof id !== "string" || !id) continue
      links.push({ id, label: typeof label === "string" ? label : "", url: typeof url === "string" ? url : "" })
    }
  }
  return links
}

/**
 * The content visitors see. Public pages fall back to the draft only for sites published
 * before snapshots existed, so link ids are checked against the same blocks.
 */
export function visibleContent(site: { publishedContent: unknown; content: unknown }): unknown {
  return site.publishedContent ?? site.content
}

async function readJsonBody(req: Request): Promise<{ ok: true; body: unknown } | { ok: false; status: 400 | 413 }> {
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

const NOT_FOUND: TrackResult = { status: 404, body: { error: "Unknown site or link." }, stored: false }

export async function handleTrack(req: Request, now: Date = new Date()): Promise<TrackResult> {
  const read = await readJsonBody(req)
  if (!read.ok) {
    return read.status === 413
      ? { status: 413, body: { error: "Event is too large." }, stored: false }
      : { status: 400, body: { error: "Invalid event." }, stored: false }
  }

  const parsed = trackRequestSchema.safeParse(read.body)
  if (!parsed.success) return { status: 400, body: { error: "Invalid event." }, stored: false }
  const { siteId, eventType, linkId, referrer } = parsed.data

  const userAgent = req.headers.get("user-agent")
  if (isBot(userAgent)) return ACCEPTED(false, "bot")

  // Read before writing: unknown site ids cost one indexed lookup and leave no rows.
  const site = await prisma.site.findUnique({
    where: { id: siteId },
    select: {
      id: true,
      published: true,
      suspendedAt: true,
      content: true,
      publishedContent: true,
      user: { select: { disabledAt: true } },
    },
  })
  if (!site || !site.published || site.suspendedAt || site.user.disabledAt) return NOT_FOUND

  if (eventType === "link_click") {
    const known = linksInContent(visibleContent(site)).some((link) => link.id === linkId)
    if (!known) return NOT_FOUND
  }

  const ip = clientIp(req.headers)
  const limit = await rateLimit({ key: rateLimitKey(ip, site.id), limit: TRACK_LIMIT, windowSeconds: TRACK_WINDOW_SECONDS })
  if (!limit.ok) return { status: 429, body: { error: "Too many events." }, stored: false }

  await prisma.analyticsEvent.create({
    data: {
      siteId: site.id,
      eventType,
      linkId: eventType === "link_click" ? linkId : null,
      referrer: referrerHost(referrer),
      country: countryFromHeaders(req.headers),
      deviceType: deviceType(userAgent),
      visitorHash: visitorHash({ ip, userAgent: userAgent ?? "", siteId: site.id, date: now }),
      timestamp: now,
    },
  })
  return ACCEPTED(true)
}
