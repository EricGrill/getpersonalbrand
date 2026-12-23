import { createHash } from "node:crypto"
import { rateLimit } from "@/lib/rate-limit"

const MINUTE = 60
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

const VISITOR_LIMITS = [
  { name: "minute", limit: 5, windowSeconds: MINUTE, error: "Please wait a minute before searching again." },
  { name: "hour", limit: 20, windowSeconds: HOUR, error: "That is a lot of names. Please try again in an hour." },
  { name: "day", limit: 60, windowSeconds: DAY, error: "You have reached today's limit. Please come back tomorrow." },
]
/** Past this, everyone still gets results, just without the AI. Nobody can lock others out cheaply. */
const AI_DAILY_LIMIT = 1000
/** Last resort for the domain registries, far above real use. */
const SEARCH_DAILY_LIMIT = 5000
/** Each search holds a request open for several seconds. */
const MAX_ACTIVE = 8
let active = 0

/** Only our own pages may call the API, so other sites cannot spend our limits through their visitors. */
export function fromOwnPage(req: Request): boolean {
  if (!req.headers.get("content-type")?.toLowerCase().startsWith("application/json")) return false
  const site = req.headers.get("sec-fetch-site")
  if (site && site !== "same-origin") return false
  const origin = req.headers.get("origin")
  if (!origin) return site === "same-origin"
  try {
    return new URL(origin).host === req.headers.get("host")
  } catch {
    return false
  }
}

/** Returns the message to show when this visitor, or the whole service, is over a limit. */
export async function overLimit(ip: string): Promise<string | null> {
  // Hashed so the table never holds a visitor's address.
  const visitor = createHash("sha256").update(`${process.env.NEXTAUTH_SECRET}:${ip}`).digest("hex").slice(0, 32)
  for (const { name, limit, windowSeconds, error } of VISITOR_LIMITS) {
    if (!(await rateLimit({ key: `names:${name}:${visitor}`, limit, windowSeconds })).ok) return error
  }
  const total = await rateLimit({ key: "names:all", limit: SEARCH_DAILY_LIMIT, windowSeconds: DAY })
  return total.ok ? null : "The name finder is very busy today. Please try again tomorrow."
}

export async function aiAllowance(): Promise<boolean> {
  return (await rateLimit({ key: "names:ai", limit: AI_DAILY_LIMIT, windowSeconds: DAY })).ok
}

/** Runs the search unless too many are already running. Null means busy. */
export async function withSlot<T>(run: () => Promise<T>): Promise<T | null> {
  if (active >= MAX_ACTIVE) return null
  active++
  try {
    return await run()
  } finally {
    active--
  }
}
