import { validateUsername } from "@/lib/usernames"

// Pure host routing decisions for src/proxy.ts. Keep this module free of Next imports so it is unit-testable.

export type HostDecision =
  | { action: "next" }
  | { action: "rewrite"; pathname: string }
  | { action: "redirect"; host: string }
  | { action: "notFound" }

export interface HostRoutingOptions {
  /** HTTP method of the request. Defaults to GET. */
  method?: string
  /** Apex domain, e.g. getpersonalbrand.com. Defaults to NEXT_PUBLIC_APP_DOMAIN. */
  appDomain?: string
  /** Extra app hosts (comma-separated string or list). Defaults to APP_HOSTS. */
  appHosts?: string | string[]
}

// Public API routes a tenant site may call on its own host (docs/ARCHITECTURE.md contracts).
const TENANT_POST_ROUTES = new Set(["/api/analytics/track", "/api/contact", "/api/reports"])

// Generated share image of a published site (src/app/{s,d}/.../opengraph-image). Read-only.
const SHARE_IMAGE_SEGMENT = "opengraph-image"

function isReadMethod(method: string): boolean {
  return method === "GET" || method === "HEAD"
}

export function normalizeHost(host: string): string {
  let value = host.trim().toLowerCase()
  if (value.startsWith("[")) {
    // IPv6 literal, keep the brackets and drop any port.
    const end = value.indexOf("]")
    return end === -1 ? value : value.slice(0, end + 1)
  }
  value = value.replace(/:\d*$/, "")
  return value.replace(/\.$/, "")
}

function parseAppHosts(input: string | string[] | undefined): Set<string> {
  const list = Array.isArray(input) ? input : (input ?? "").split(",")
  return new Set(list.map(normalizeHost).filter(Boolean))
}

function isLocalHost(host: string): boolean {
  // Only the bare loopback names: <username>.localhost stays a tenant host so subdomain mode works locally.
  return host === "localhost" || host === "127.0.0.1" || host === "[::1]"
}

function isStaticAsset(pathname: string): boolean {
  if (pathname.startsWith("/_next/")) return true
  const last = pathname.slice(pathname.lastIndexOf("/") + 1)
  return !pathname.startsWith("/api/") && /\.[a-z0-9]+$/i.test(last)
}

function decodeSegment(segment: string): string | null {
  try {
    return decodeURIComponent(segment)
  } catch {
    return null
  }
}

// /s/* and /d/* are internal render routes; only this proxy rewrites to them.
function isInternalRoute(pathname: string): boolean {
  return /^\/(s|d)(\/|$)/.test(pathname)
}

function appHostDecision(pathname: string, method: string): HostDecision {
  if (isInternalRoute(pathname)) return { action: "notFound" }

  const match = /^\/site\/([^/]+)(\/opengraph-image)?\/?$/.exec(pathname)
  if (match) {
    const username = decodeSegment(match[1])
    if (username === null) return { action: "notFound" }
    const base = `/s/${encodeURIComponent(username.toLowerCase())}`
    if (!match[2]) return { action: "rewrite", pathname: base }
    if (!isReadMethod(method)) return { action: "notFound" }
    return { action: "rewrite", pathname: `${base}/${SHARE_IMAGE_SEGMENT}` }
  }
  return { action: "next" }
}

function tenantDecision(pathname: string, method: string, target: string): HostDecision {
  if (pathname === "/") return { action: "rewrite", pathname: target }
  if (pathname.replace(/\/$/, "") === `/${SHARE_IMAGE_SEGMENT}` && isReadMethod(method)) {
    return { action: "rewrite", pathname: `${target}/${SHARE_IMAGE_SEGMENT}` }
  }
  // Check internal routes before static assets: /d/other.com has a dot in its last segment.
  if (isInternalRoute(pathname)) return { action: "notFound" }
  if (isStaticAsset(pathname)) return { action: "next" }
  if (method === "POST" && TENANT_POST_ROUTES.has(pathname.replace(/\/$/, ""))) {
    return { action: "next" }
  }
  return { action: "notFound" }
}

export function resolveHost(
  rawHost: string,
  pathname: string,
  options: HostRoutingOptions = {},
): HostDecision {
  const method = (options.method ?? "GET").toUpperCase()
  const host = normalizeHost(rawHost)
  const apex = normalizeHost(
    options.appDomain ?? process.env.NEXT_PUBLIC_APP_DOMAIN ?? "getpersonalbrand.com",
  )
  const extraAppHosts = parseAppHosts(options.appHosts ?? process.env.APP_HOSTS)

  if (
    !host ||
    host === apex ||
    host === `www.${apex}` ||
    isLocalHost(host) ||
    host.endsWith(".vercel.app") ||
    extraAppHosts.has(host)
  ) {
    return appHostDecision(pathname, method)
  }

  if (host === `app.${apex}`) return { action: "redirect", host: apex }

  if (host.endsWith(`.${apex}`)) {
    const subdomain = host.slice(0, -(apex.length + 1))
    if (subdomain.includes(".") || !validateUsername(subdomain).ok) {
      return { action: "notFound" }
    }
    return tenantDecision(pathname, method, `/s/${subdomain}`)
  }

  return tenantDecision(pathname, method, `/d/${encodeURIComponent(host)}`)
}
