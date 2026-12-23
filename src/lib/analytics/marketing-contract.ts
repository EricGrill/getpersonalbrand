import { z } from "zod"

export const MARKETING_PATHS = ["/", "/names", "/privacy", "/terms", "/acceptable-use", "/register"] as const
export const MARKETING_EVENT_TYPES = ["page_view", "builder_start", "signup"] as const
export const RESUME_LINK_EVENT_TYPES = ["resume_link_impression", "resume_link_click"] as const

const referrerSchema = z.string().max(2048).nullish()

export const marketingTrackRequestSchema = z.union([
  z.object({
    path: z.enum(MARKETING_PATHS),
    eventType: z.enum(MARKETING_EVENT_TYPES),
    referrer: referrerSchema,
  }),
  z.object({
    path: z.literal("/dashboard"),
    eventType: z.enum(RESUME_LINK_EVENT_TYPES),
    referrer: referrerSchema,
  }),
])

export type MarketingEventType = (typeof MARKETING_EVENT_TYPES)[number]
export type MarketingPath = (typeof MARKETING_PATHS)[number]
export type ResumeLinkEventType = (typeof RESUME_LINK_EVENT_TYPES)[number]

export function isMarketingPath(path: string): path is MarketingPath {
  return (MARKETING_PATHS as readonly string[]).includes(path)
}
