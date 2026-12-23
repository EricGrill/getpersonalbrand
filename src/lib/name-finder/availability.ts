// Asks each registry's public RDAP service. No account or key: the registrar key can
// spend money, so it must never live on this server.
const RDAP = {
  com: "https://rdap.verisign.com/com/v1/",
  ai: "https://rdap.identitydigital.services/rdap/",
  net: "https://rdap.verisign.com/net/v1/",
  org: "https://rdap.publicinterestregistry.org/rdap/",
} as const

export const TLDS = Object.keys(RDAP) as (keyof typeof RDAP)[]

/** "available" means the registry has no record. It may still be reserved or premium priced. */
export type Availability = "available" | "taken" | "unknown"
export interface DomainResult {
  domain: string
  status: Availability
}

const TIMEOUT_MS = 4_000
const CACHE_MS = 10 * 60_000
const CACHE_MAX = 5_000
const CONCURRENCY = 12
const cache = new Map<string, { status: Availability; expires: number }>()

async function lookup(slug: string, tld: keyof typeof RDAP): Promise<DomainResult> {
  const domain = `${slug}.${tld}`
  const hit = cache.get(domain)
  if (hit && hit.expires > Date.now()) return { domain, status: hit.status }
  let status: Availability = "unknown"
  try {
    const response = await fetch(`${RDAP[tld]}domain/${domain}`, {
      headers: { Accept: "application/rdap+json" },
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    await response.body?.cancel()
    if (response.status === 200) status = "taken"
    else if (response.status === 404) status = "available"
  } catch {
    // Unknown is an honest answer; never guess that a domain is free.
  }
  if (status !== "unknown") {
    if (cache.size >= CACHE_MAX) cache.delete(cache.keys().next().value!)
    cache.set(domain, { status, expires: Date.now() + CACHE_MS })
  }
  return { domain, status }
}

export async function checkDomains(slugs: string[]): Promise<Map<string, DomainResult[]>> {
  const jobs = slugs.flatMap((slug) => TLDS.map((tld) => ({ slug, tld })))
  const done: DomainResult[] = new Array(jobs.length)
  let next = 0
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      while (next < jobs.length) {
        const i = next++
        done[i] = await lookup(jobs[i].slug, jobs[i].tld)
      }
    }),
  )
  return new Map(slugs.map((slug, i) => [slug, done.slice(i * TLDS.length, (i + 1) * TLDS.length)]))
}
