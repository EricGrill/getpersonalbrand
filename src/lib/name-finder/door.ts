import { createHash } from "node:crypto"
import { z } from "zod"
import { analyticsSalt, isBot } from "@/lib/analytics/ingest"
import { prisma } from "@/lib/prisma"
import { clientIp, rateLimit } from "@/lib/rate-limit"
import { fromOwnPage } from "./guard"
import { carriedDomain } from "./door-pick"

export { carriedDomain, openComDomain, registerHref } from "./door-pick"

export const DOOR_EVENT_TYPES = ["open_com_shown", "use_domain_click"] as const
export const DOOR_STATS_DAYS = 30
const DOOR_IP_LIMIT = 60
const DOOR_WINDOW_SECONDS = 60

const doorRequestSchema = z.object({
  eventType: z.enum(DOOR_EVENT_TYPES),
  domain: z.string().max(253).nullish(),
})

export type DoorEventType = (typeof DOOR_EVENT_TYPES)[number]
export type DoorResult =
  | { status: 202; body: { success: true } }
  | { status: 400 | 403 | 429; body: { error: string } }

const ACCEPTED: DoorResult = { status: 202, body: { success: true } }

export function doorVisitorHash(input: { ip: string; userAgent: string; now: Date; salt: string }): string {
  const day = input.now.toISOString().slice(0, 10)
  return createHash("sha256")
    .update([input.ip, input.userAgent, "names-door", day, input.salt].join("\u0000"))
    .digest("hex")
}

export function summarizeDoorEvents(events: { eventType: string; visitorHash: string }[]) {
  const shown = new Set<string>()
  const clicked = new Set<string>()
  for (const event of events) {
    if (event.eventType === "open_com_shown") shown.add(event.visitorHash)
    if (event.eventType === "use_domain_click") clicked.add(event.visitorHash)
  }
  const sessionsWithOpenCom = shown.size
  const useDomainClicks = clicked.size
  return {
    sessionsWithOpenCom,
    useDomainClicks,
    clickRate: sessionsWithOpenCom === 0 ? 0 : useDomainClicks / sessionsWithOpenCom,
  }
}

export async function doorStats(now: Date = new Date()) {
  const since = new Date(now.getTime() - DOOR_STATS_DAYS * 24 * 60 * 60 * 1000)
  const events = await prisma.nameFinderDoorEvent.findMany({
    where: { createdAt: { gte: since } },
    select: { eventType: true, visitorHash: true },
  })
  return summarizeDoorEvents(events)
}

export async function handleDoorEvent(req: Request, now: Date = new Date()): Promise<DoorResult> {
  if (!fromOwnPage(req)) return { status: 403, body: { error: "Please use the name finder on our website." } }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return { status: 400, body: { error: "Invalid request." } }
  }

  const parsed = doorRequestSchema.safeParse(body)
  if (!parsed.success) return { status: 400, body: { error: "Invalid event." } }

  const domain = parsed.data.eventType === "use_domain_click"
    ? carriedDomain("", parsed.data.domain)
    : null
  if (parsed.data.eventType === "use_domain_click" && !domain) {
    return { status: 400, body: { error: "Invalid event." } }
  }

  const userAgent = req.headers.get("user-agent") ?? ""
  if (isBot(userAgent)) return ACCEPTED

  const ip = clientIp(req.headers)
  const salt = analyticsSalt()
  const visitor = createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32)
  const limit = await rateLimit({ key: `names-door:${visitor}`, limit: DOOR_IP_LIMIT, windowSeconds: DOOR_WINDOW_SECONDS, now })
  if (!limit.ok) return { status: 429, body: { error: "Too many events." } }

  await prisma.nameFinderDoorEvent.create({
    data: {
      eventType: parsed.data.eventType,
      visitorHash: doorVisitorHash({ ip, userAgent, now, salt }),
      domain,
    },
  })
  return ACCEPTED
}
