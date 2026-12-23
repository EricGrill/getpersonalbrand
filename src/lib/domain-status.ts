/** A verified domain must show a serving check no older than this. */
export const SERVING_MAX_AGE_MS = 10 * 60 * 1000
/** Route sync runs every minute; treat a gap longer than this as stopped. */
export const SYNC_MAX_AGE_MS = 10 * 60 * 1000

export type DomainSyncHeartbeat = {
  lastSyncAt: Date | string | null
  lastRouteWriteAt: Date | string | null
}

export type DomainServingFields = {
  status: string
  lastError?: string | null
  servingAt?: Date | string | null
  servingCheckedAt?: Date | string | null
  servingError?: string | null
}

function asTime(value: Date | string | null | undefined): number | null {
  if (!value) return null
  const time = new Date(value).getTime()
  return Number.isNaN(time) ? null : time
}

export function isFresh(value: Date | string | null | undefined, now: Date, maxAgeMs: number): boolean {
  const time = asTime(value)
  return time !== null && now.getTime() - time <= maxAgeMs
}

export function formatAge(value: Date | string | null | undefined, now: Date = new Date()): string {
  const time = asTime(value)
  if (time === null) return "never"
  const minutes = Math.max(0, Math.round((now.getTime() - time) / 60_000))
  if (minutes < 1) return "just now"
  if (minutes === 1) return "1 min ago"
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.round(minutes / 60)
  return hours === 1 ? "1 hr ago" : `${hours} hr ago`
}

/** Route is healthy when the cron GET is recent. After the sync script has POSTed once, that write must stay recent too. */
export function isRouteSynced(sync: DomainSyncHeartbeat | null | undefined, now: Date = new Date()): boolean {
  if (!sync || !isFresh(sync.lastSyncAt, now, SYNC_MAX_AGE_MS)) return false
  if (sync.lastRouteWriteAt && !isFresh(sync.lastRouteWriteAt, now, SYNC_MAX_AGE_MS)) return false
  return true
}

export function isHttpsServing(domain: DomainServingFields, now: Date = new Date()): boolean {
  return Boolean(
    domain.servingAt &&
    !domain.servingError &&
    isFresh(domain.servingCheckedAt, now, SERVING_MAX_AGE_MS),
  )
}

export function isDomainServing(
  domain: DomainServingFields,
  sync: DomainSyncHeartbeat | null | undefined,
  now: Date = new Date(),
): boolean {
  return domain.status === "verified" && isRouteSynced(sync, now) && isHttpsServing(domain, now)
}

function mark(ok: boolean, unknown: boolean): string {
  if (ok) return "✓"
  if (unknown) return "…"
  return "✗"
}

export function domainStatusLine(
  domain: DomainServingFields,
  sync: DomainSyncHeartbeat | null | undefined,
  now: Date = new Date(),
): string | null {
  if (domain.status !== "verified") return null
  const routeUnknown = !sync?.lastSyncAt
  const httpsUnknown = !domain.servingCheckedAt
  const httpsOk = isHttpsServing(domain, now)
  const checked = domain.servingCheckedAt ? ` (checked ${formatAge(domain.servingCheckedAt, now)})` : " (not checked yet)"
  return `DNS ✓ · Route ${mark(isRouteSynced(sync, now), routeUnknown)} · HTTPS ${mark(httpsOk, httpsUnknown)}${checked}`
}

export function domainNextStep(
  domain: DomainServingFields,
  sync: DomainSyncHeartbeat | null | undefined,
  now: Date = new Date(),
): string | null {
  if (domain.status !== "verified") return domain.lastError ?? null
  if (isDomainServing(domain, sync, now)) return null
  if (!isRouteSynced(sync, now)) {
    return "Domain routes have not synced recently. The server retries every minute."
  }
  if (domain.servingError) return domain.servingError
  if (!domain.servingCheckedAt) return "Waiting for the first HTTPS check. We retry every minute."
  if (!isFresh(domain.servingCheckedAt, now, SERVING_MAX_AGE_MS)) {
    return "The HTTPS check is older than 10 minutes. We retry every minute."
  }
  return "This domain is not serving over HTTPS yet. We retry every minute."
}

export function dashboardDomainSummary(
  domains: DomainServingFields[],
  sync: DomainSyncHeartbeat | null | undefined,
  now: Date = new Date(),
): { count: number; serving: number } {
  return {
    count: domains.length,
    serving: domains.filter((domain) => isDomainServing(domain, sync, now)).length,
  }
}
