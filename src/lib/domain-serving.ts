export const SERVING_FRESH_MS = 10 * 60 * 1000

export type ServingSnapshot = {
  status: string
  lastError: string | null
  servingAt: Date | string | null
  servingError: string | null
  servingCheckedAt: Date | string | null
}

export type PipelineStatus = {
  dnsOk: boolean
  routeOk: boolean
  httpsOk: boolean
  green: boolean
  line: string
  nextStep: string | null
}

function asDate(value: Date | string | null | undefined): Date | null {
  if (!value) return null
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

function isFresh(value: Date | string | null | undefined, now: Date): boolean {
  const date = asDate(value)
  return Boolean(date && now.getTime() - date.getTime() <= SERVING_FRESH_MS)
}

export function formatCheckedAge(checkedAt: Date | string | null | undefined, now = new Date()): string {
  const date = asDate(checkedAt)
  if (!date) return "not checked yet"
  const minutes = Math.max(0, Math.floor((now.getTime() - date.getTime()) / 60000))
  if (minutes < 1) return "just now"
  if (minutes === 1) return "1 min ago"
  if (minutes < 120) return `${minutes} min ago`
  const hours = Math.floor(minutes / 60)
  return hours === 1 ? "1 hour ago" : `${hours} hours ago`
}

function mark(ok: boolean): string {
  return ok ? "✓" : "✗"
}

export function domainPipelineStatus(
  domain: ServingSnapshot,
  lastSyncAt: Date | string | null,
  now = new Date(),
): PipelineStatus {
  const dnsOk = domain.status === "verified"
  const routeOk = isFresh(lastSyncAt, now)
  const httpsOk = dnsOk && !domain.servingError && Boolean(asDate(domain.servingAt)) && isFresh(domain.servingCheckedAt, now)
  const checked = formatCheckedAge(domain.servingCheckedAt ?? lastSyncAt, now)
  const line = `DNS ${mark(dnsOk)} · Route ${mark(routeOk)} · HTTPS ${mark(httpsOk)} (checked ${checked})`

  let nextStep: string | null = null
  if (!dnsOk) nextStep = domain.lastError
  else if (!routeOk) nextStep = "The domain route sync has not run recently — we retry every minute"
  else if (domain.servingError) nextStep = domain.servingError
  else if (!httpsOk) nextStep = "Certificate not issued yet — we retry every minute"
  else if (domain.lastError) nextStep = domain.lastError

  return { dnsOk, routeOk, httpsOk, green: dnsOk && routeOk && httpsOk, line, nextStep }
}

export async function probeHttpsRelease(
  domain: string,
  fetcher: typeof fetch = fetch,
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const response = await fetcher(`https://${domain}/release.json`, {
      redirect: "manual",
      signal: AbortSignal.timeout(8000),
      headers: { "cache-control": "no-cache" },
    })
    if (response.status !== 200) {
      return { ok: false, error: "The domain is not serving this site over HTTPS yet — we retry every minute" }
    }
    const body = await response.json() as { sha?: unknown }
    if (typeof body?.sha !== "string" || !/^[0-9a-f]{40}$/.test(body.sha)) {
      return { ok: false, error: "The domain is not serving this site over HTTPS yet — we retry every minute" }
    }
    return { ok: true }
  } catch {
    return { ok: false, error: "Certificate not issued yet — we retry every minute" }
  }
}

export function dashboardDomainSummary(
  domains: ServingSnapshot[],
  lastSyncAt: Date | string | null,
  now = new Date(),
): { count: number; serving: number; label: string } {
  const count = domains.length
  const serving = domains.filter((domain) => domainPipelineStatus(domain, lastSyncAt, now).green).length
  if (count === 0) return { count, serving, label: "None connected" }
  if (serving === count) {
    return { count, serving, label: count === 1 ? "1 serving over HTTPS" : `${count} serving over HTTPS` }
  }
  return { count, serving, label: `${count} connected, ${serving} serving` }
}
