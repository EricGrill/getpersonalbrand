import { aiConfigured, aiNames, RefusedBrief } from "./ai"
import { checkDomains, type DomainResult } from "./availability"
import { toIdeas, wordplayNames, type NameIdea, type NameRequest } from "./names"

export const IDEAS_PER_SEARCH = 10

export interface FoundName extends NameIdea {
  domains: DomainResult[]
}
export interface NameResults {
  names: FoundName[]
  /** "basic" when the AI model was unavailable and words were simply combined. */
  source: "ai" | "basic"
}

function rank(found: FoundName): number {
  const free = found.domains.filter((domain) => domain.status === "available")
  const com = free.some((domain) => domain.domain.endsWith(".com"))
  return found.score + (com ? 100 : 0) + free.length * 5
}

export async function findNames(request: NameRequest, useAi = true): Promise<NameResults> {
  let ideas: NameIdea[] = []
  let source: NameResults["source"] = "ai"
  if (useAi && aiConfigured()) {
    try {
      ideas = toIdeas(await aiNames(request, IDEAS_PER_SEARCH + 6), request.avoid)
    } catch (error) {
      if (error instanceof RefusedBrief) throw error
      console.error("Name finder AI failed:", error instanceof Error ? error.message : "unknown error")
    }
  }
  if (!ideas.length) {
    source = "basic"
    ideas = toIdeas(wordplayNames(request), request.avoid)
  }
  ideas = ideas.slice(0, IDEAS_PER_SEARCH + 6)
  const domains = await checkDomains(ideas.map((idea) => idea.slug))
  const names = ideas
    .map((idea) => ({ ...idea, domains: domains.get(idea.slug) ?? [] }))
    .sort((a, b) => rank(b) - rank(a))
    .slice(0, IDEAS_PER_SEARCH)
  return { names, source }
}
