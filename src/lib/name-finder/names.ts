import { z } from "zod"

export const NAME_STYLES = ["any", "invented", "descriptive", "personal"] as const
export type NameStyle = (typeof NAME_STYLES)[number]

const text = (max: number) =>
  z.string().trim().max(max).refine((value) => !value.includes("\u0000"), "Invalid characters")

export const nameRequestSchema = z.object({
  description: text(500).pipe(z.string().min(3, "Tell us a little about what you are naming.")),
  style: z.enum(NAME_STYLES).default("any"),
  /** A name the visitor liked; new ideas should feel similar. */
  like: text(40).optional(),
  /** Names already shown, so "more" never repeats them. */
  avoid: z.array(text(40)).max(100).default([]),
})
export type NameRequest = z.infer<typeof nameRequestSchema>

export interface NameIdea {
  name: string
  /** Domain label: lowercase letters and digits only. */
  slug: string
  reason: string
  score: number
}

export const MIN_SLUG = 3
export const MAX_SLUG = 20

export function toSlug(name: string): string {
  return name
    .normalize("NFKD")
    .toLowerCase()
    .replace(/\.(com|ai|app|org|net|io|co)$/, "")
    .replace(/[^a-z0-9]/g, "")
}

/** 0-100 for how easy a name is to say, spell and remember. Ported from BrandSpark. */
export function scoreName(slug: string): number {
  let score = 100
  if (slug.length < 4) score -= 20
  else if (slug.length > 12) score -= 15
  else if (slug.length > 10) score -= 5

  const vowels = slug.replace(/[^aeiouy]/g, "").length / Math.max(slug.length, 1)
  if (vowels < 0.2 || vowels > 0.7) score -= 15
  else if (vowels < 0.27 || vowels > 0.6) score -= 5

  if (/[^aeiouy\d]{4,}/.test(slug)) score -= 10
  if (/(.)\1\1/.test(slug)) score -= 10
  if (/\d/.test(slug)) score -= 10
  return Math.max(0, score)
}

/** Clean, dedupe and score raw ideas. Anything that cannot be a domain label is dropped. */
export function toIdeas(raw: { name: string; reason: string }[], avoid: string[]): NameIdea[] {
  const seen = new Set(avoid.map(toSlug))
  const ideas: NameIdea[] = []
  for (const item of raw) {
    const name = item.name.replace(/\s+/g, " ").trim().slice(0, 40)
    const slug = toSlug(name)
    if (slug.length < MIN_SLUG || slug.length > MAX_SLUG || seen.has(slug)) continue
    seen.add(slug)
    ideas.push({ name, slug, reason: item.reason.replace(/\s+/g, " ").trim().slice(0, 160), score: scoreName(slug) })
  }
  return ideas
}

const STOPWORDS = new Set(
  ("a about all also an and are as at be best business by can company do for from get have help helps i in into is it its " +
    "like local make makes making me my name new of on or our people pa personal provide sell selling service services " +
    "small so that the their them they this to up us use want we website who will with you your").split(" "),
)
const PARTNERS = ["haven", "craft", "nest", "north", "bright", "field", "forge", "harbor", "loom", "spark", "grove", "co"]

const capital = (word: string) => word.charAt(0).toUpperCase() + word.slice(1)

/** Word mixing for when the AI model cannot be reached. */
export function wordplayNames({ description, like, avoid }: NameRequest): { name: string; reason: string }[] {
  const words = [...new Set(`${like ?? ""} ${description}`.toLowerCase().match(/[a-z]{3,10}/g) ?? [])]
    .filter((word) => !STOPWORDS.has(word))
    .slice(0, 5)
  const mixed: { name: string; reason: string }[] = []
  // Rotate the partner words so asking for more moves on to fresh ones.
  PARTNERS.forEach((_, i) => {
    words.forEach((word, w) => {
      const partner = PARTNERS[(i + w * 5) % PARTNERS.length]
      mixed.push({ name: capital(word) + capital(partner), reason: `Combines "${word}" with "${partner}".` })
    })
  })
  for (const a of words) for (const b of words) {
    if (a !== b) mixed.push({ name: capital(a) + capital(b), reason: `Combines "${a}" and "${b}".` })
  }
  const used = new Set(avoid.map(toSlug))
  return mixed.filter((item) => !used.has(toSlug(item.name)))
}
