const COM_DOMAIN = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.com$/

export function openComDomain(item: {
  slug: string
  domains: { domain: string; status: string }[]
}): string | null {
  const domain = `${item.slug}.com`
  return item.domains.some((entry) => entry.domain === domain && entry.status === "available") ? domain : null
}

export function registerHref(slug: string, domain?: string | null): string {
  const params = new URLSearchParams({ username: slug })
  if (domain) params.set("domain", domain)
  return `/register?${params.toString()}`
}

export function carriedDomain(username: string, domain: unknown): string | null {
  if (typeof domain !== "string") return null
  const value = domain.trim().toLowerCase()
  if (!COM_DOMAIN.test(value)) return null
  if (username && value !== `${username}.com`) return null
  return value
}

export function trackDoorEvent(eventType: "open_com_shown" | "use_domain_click", domain?: string) {
  const body = domain ? { eventType, domain } : { eventType }
  void fetch("/api/names/door", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    keepalive: true,
  }).catch(() => {
    // Counting must never block the name finder or signup.
  })
}
