import { z } from "zod"

export const MARKETING_PATHS = ["/", "/templates", "/features", "/names", "/privacy", "/terms", "/acceptable-use", "/register"] as const
export const MARKETING_EVENT_TYPES = ["page_view", "builder_start", "signup"] as const

export const marketingTrackRequestSchema = z.object({
  path: z.enum(MARKETING_PATHS),
  eventType: z.enum(MARKETING_EVENT_TYPES),
  referrer: z.string().max(2048).nullish(),
})

export type MarketingEventType = (typeof MARKETING_EVENT_TYPES)[number]
export type MarketingPath = (typeof MARKETING_PATHS)[number]

export function isMarketingPath(path: string): path is MarketingPath {
  return (MARKETING_PATHS as readonly string[]).includes(path)
}
