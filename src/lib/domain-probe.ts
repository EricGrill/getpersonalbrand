const SHA = /^[0-9a-f]{7,40}$/i
const HOSTNAME = /^(?=.{4,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]*[a-z0-9]$/
const PROBE_TIMEOUT_MS = 4000

export const CERTIFICATE_PENDING = "Certificate not issued yet — we retry every minute"

export type ProbeResult = { ok: true } | { ok: false; error: string }

function errorText(error: unknown): string {
  const parts: string[] = []
  let current: unknown = error
  for (let i = 0; i < 4 && current; i++) {
    if (current instanceof Error) {
      const code = (current as NodeJS.ErrnoException).code
      parts.push(current.name, current.message, code ?? "")
      current = current.cause
    } else {
      parts.push(String(current))
      break
    }
  }
  return parts.join(" ")
}

export function probeFailureMessage(error: unknown): string {
  const text = errorText(error)
  if (/abort|timeout|timed out/i.test(text)) return "The HTTPS check timed out. We retry every minute."
  if (/cert|ssl|tls|unable to verify|self[- ]signed|hostname\/ip does not match|ERR_TLS/i.test(text)) {
    return CERTIFICATE_PENDING
  }
  if (/ENOTFOUND|EAI_AGAIN|getaddrinfo/i.test(text)) return "The domain did not resolve. We retry every minute."
  return "Could not reach this domain over HTTPS. We retry every minute."
}

/** Fetch https://<domain>/release.json and confirm this app answered over HTTPS. */
export async function probeHttps(
  domain: string,
  fetcher: typeof fetch = fetch,
): Promise<ProbeResult> {
  if (!HOSTNAME.test(domain)) return { ok: false, error: "Could not reach this domain over HTTPS. We retry every minute." }
  try {
    const response = await fetcher(`https://${domain}/release.json`, {
      method: "GET",
      redirect: "manual",
      cache: "no-store",
      signal: AbortSignal.timeout(PROBE_TIMEOUT_MS),
      headers: { Accept: "application/json" },
    })
    if (response.status >= 300 && response.status < 400) {
      return { ok: false, error: "The domain redirected instead of serving this site. We retry every minute." }
    }
    if (!response.ok) {
      if (response.status === 404) return { ok: false, error: "The domain is not serving this site yet. We retry every minute." }
      return { ok: false, error: `The domain answered HTTPS with HTTP ${response.status}. We retry every minute.` }
    }
    const body = await response.json().catch(() => null) as { sha?: unknown } | null
    if (!body || typeof body.sha !== "string" || !SHA.test(body.sha)) {
      return { ok: false, error: "The domain did not serve this site. We retry every minute." }
    }
    return { ok: true }
  } catch (error) {
    return { ok: false, error: probeFailureMessage(error) }
  }
}
