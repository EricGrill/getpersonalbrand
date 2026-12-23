import { randomBytes } from "node:crypto"
import { isIP } from "node:net"
import { domainToASCII } from "node:url"
import { Prisma, type Domain } from "@prisma/client"
import { prisma } from "./prisma"
import { checkDns, DnsUnavailable, dnsRecords, domainsConfigured, serverIp, type DnsCheck } from "./domain-dns"
import { probeHttps } from "./domain-probe"
import { isDomainServing } from "./domain-status"
import { rateLimit } from "./rate-limit"

const HOUR_MS = 60 * 60 * 1000
/** Unproven claims are checked automatically this long. After it, another site may claim the domain. */
export const CLAIM_MS = 72 * HOUR_MS
const PENDING_RECHECK_MS = 2 * 60 * 1000
const VERIFIED_RECHECK_MS = 24 * HOUR_MS
const RECHECK_BATCH = 10
/** Let's Encrypt limits are shared by every site on the server, so cap new certificates. */
const NEW_DOMAINS_PER_DAY = 40
export const DOMAIN_SYNC_ID = "default"
const clearedServing = { servingAt: null, servingCheckedAt: null, servingError: null }

export class DomainError extends Error {
  constructor(message: string, public readonly status = 400, public readonly domain?: Domain) {
    super(message)
  }
}

export function normalizeDomain(value: unknown): string {
  if (typeof value !== "string") throw new DomainError("Enter a valid domain name")
  const input = value.trim().toLowerCase()
  if (!input || /[\s/:@?#\\%]/u.test(input)) throw new DomainError("Enter a domain without a scheme, port or path")
  const domain = domainToASCII(input).replace(/\.$/, "")
  const labels = domain.split(".")
  if (!domain || domain.length > 253 || isIP(domain) || labels.length < 2 ||
      !/[a-z]/.test(labels.at(-1)!) ||
      labels.some((label) => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label))) {
    throw new DomainError("Enter a valid domain name")
  }
  const appDomain = domainToASCII((process.env.NEXT_PUBLIC_APP_DOMAIN || "getpersonalbrand.com").trim().toLowerCase()).replace(/\.$/, "")
  if ([appDomain, "getpersonalbrand.com"].some((app) => domain === app || domain.endsWith(`.${app}`))) {
    throw new DomainError("The app domain and its subdomains cannot be added")
  }
  return domain
}

function requireConfigured() {
  if (!domainsConfigured()) throw new DomainError("Custom domains are not available yet", 503)
}

const newToken = () => `gpb-verify-${randomBytes(16).toString("hex")}`

// Reserve first so remote failures leave a durable record that can be retried or removed.
async function reserveDomain(siteId: string, userId: string, domain: string) {
  try {
    return await prisma.$transaction(async (tx) => {
      const sites = await tx.$queryRaw<{ id: string }[]>`
        SELECT "id" FROM "Site" WHERE "id" = ${siteId} AND "userId" = ${userId} FOR UPDATE
      `
      if (!sites.length) throw new DomainError("Site not found", 404)
      const claimed = await tx.domain.findUnique({ where: { domain } })
      if (claimed) {
        // Nobody can hold a domain they never proved they own.
        const expired = claimed.siteId !== siteId && !claimed.verifiedAt && claimed.createdAt.getTime() < Date.now() - CLAIM_MS
        if (!expired) throw new DomainError("Domain already in use", 409)
        await tx.domain.delete({ where: { id: claimed.id } })
      }
      if (await tx.domain.count({ where: { siteId } }) >= 2) throw new DomainError("You can connect at most 2 domains per site", 409)
      return tx.domain.create({ data: {
        siteId, domain, status: "pending_verification", verification: { token: newToken() },
      } })
    })
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new DomainError("Domain already in use", 409)
    }
    throw error
  }
}

// Serialize changes to a domain so remove cannot race an in-flight check.
async function withDomain<T>(domainId: string, userId: string | undefined,
  action: (tx: Prisma.TransactionClient, domain: Domain) => Promise<T>) {
  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT "id" FROM "Domain" WHERE "id" = ${domainId} FOR UPDATE`
    const domain = await tx.domain.findUnique({ where: { id: domainId }, include: { site: { select: { userId: true } } } })
    if (!domain || (userId !== undefined && domain.site.userId !== userId)) throw new DomainError("Domain not found", 404)
    return action(tx, domain)
  }, { timeout: 20000 })
}

function savedToken(domain: Domain): string | null {
  const saved = domain.verification
  return saved && typeof saved === "object" && !Array.isArray(saved) && typeof saved.token === "string" ? saved.token : null
}

function problem(check: DnsCheck): string {
  if (!check.owned && !check.pointed) return "We could not find the records yet. DNS changes can take up to an hour."
  if (!check.owned) return "The TXT record is missing or different. It proves the domain is yours."
  return `The domain must point only to ${serverIp()}. Remove any other A or AAAA records for it.`
}

async function syncDomain(domainId: string, userId?: string) {
  requireConfigured()
  const result = await withDomain(domainId, userId, async (tx, domain) => {
    const token = savedToken(domain) ?? newToken()
    const verification = { token, records: dnsRecords(domain.domain, token) }
    let check: DnsCheck
    try {
      check = await checkDns(domain.domain, token)
    } catch (error) {
      if (!(error instanceof DnsUnavailable)) throw error
      // Keep the current status: a lookup outage must not take a working site offline.
      const updated = await tx.domain.update({ where: { id: domain.id }, data: {
        verification, lastCheckedAt: new Date(), lastError: error.message,
        ...(domain.status === "verified" ? {} : clearedServing),
      } })
      return { domain: updated, error: new DomainError(error.message, 502, updated) }
    }
    // Ownership is proven once. After that the domain only has to keep pointing here.
    const owned = check.owned || Boolean(domain.verifiedAt)
    let verified = owned && check.pointed
    let lastError = verified ? null : problem({ ...check, owned })
    if (verified && !domain.verifiedAt &&
        !(await rateLimit({ key: "domains:new", limit: NEW_DOMAINS_PER_DAY, windowSeconds: 86400 })).ok) {
      verified = false
      lastError = "Your records are correct, but we have connected the most domains we can today. We will finish this tomorrow."
    }
    const updated = await tx.domain.update({ where: { id: domain.id }, data: {
      status: verified ? "verified" : owned ? "misconfigured" : "pending_verification",
      lastError, verification, lastCheckedAt: new Date(),
      verifiedAt: verified ? domain.verifiedAt ?? new Date() : null,
      ...(verified ? {} : clearedServing),
    } })
    return { domain: updated, error: null }
  })
  // Throw outside the transaction so the row's new details are committed.
  if (result.error) throw result.error
  if (result.domain.status === "verified") return probeDomain(result.domain.id)
  return result.domain
}

async function probeDomain(domainId: string, now = new Date()): Promise<Domain> {
  const domain = await prisma.domain.findUnique({ where: { id: domainId } })
  if (!domain) throw new DomainError("Domain not found", 404)
  if (domain.status !== "verified") return domain
  const result = await probeHttps(domain.domain)
  return prisma.domain.update({
    where: { id: domain.id },
    data: result.ok
      ? { servingAt: now, servingCheckedAt: now, servingError: null }
      : { servingAt: null, servingCheckedAt: now, servingError: result.error },
  })
}

async function probeVerifiedDomains(now: Date): Promise<void> {
  const verified = await prisma.domain.findMany({
    where: { status: "verified", verifiedAt: { not: null } },
    select: { id: true },
  })
  await Promise.allSettled(verified.map(({ id }) => probeDomain(id, now)))
}

export async function getDomainSync() {
  return prisma.domainSync.findUnique({ where: { id: DOMAIN_SYNC_ID } })
}

export async function recordDomainSync(now = new Date()): Promise<void> {
  await prisma.domainSync.upsert({
    where: { id: DOMAIN_SYNC_ID },
    create: { id: DOMAIN_SYNC_ID, lastSyncAt: now, lastSyncError: null },
    update: { lastSyncAt: now, lastSyncError: null },
  })
}

export async function recordRouteWrite(now = new Date()): Promise<void> {
  await prisma.domainSync.upsert({
    where: { id: DOMAIN_SYNC_ID },
    create: { id: DOMAIN_SYNC_ID, lastRouteWriteAt: now },
    update: { lastRouteWriteAt: now },
  })
}

export async function recordDomainSyncError(message: string): Promise<void> {
  await prisma.domainSync.upsert({
    where: { id: DOMAIN_SYNC_ID },
    create: { id: DOMAIN_SYNC_ID, lastSyncError: message },
    update: { lastSyncError: message },
  })
}

export async function listVerifiedNotServing(now = new Date()) {
  const [domains, sync] = await Promise.all([
    prisma.domain.findMany({
      where: { status: "verified", verifiedAt: { not: null } },
      orderBy: { domain: "asc" },
      select: {
        id: true,
        domain: true,
        status: true,
        lastError: true,
        servingAt: true,
        servingCheckedAt: true,
        servingError: true,
        site: { select: { user: { select: { username: true, email: true } } } },
      },
    }),
    getDomainSync(),
  ])
  return {
    sync,
    domains: domains.filter((domain) => !isDomainServing(domain, sync, now)),
  }
}

export async function addDomain(siteId: string, userId: string, value: unknown) {
  requireConfigured()
  const domain = normalizeDomain(value)
  const row = await reserveDomain(siteId, userId, domain)
  return syncDomain(row.id, userId)
}

export async function verifyDomain(domainId: string, userId: string) {
  return syncDomain(domainId, userId)
}

// Server-only account deletion callers may omit userId after authorizing the account.
// The proxy drops the route on its next sync.
export async function releaseDomain(domainId: string, userId?: string): Promise<void> {
  await withDomain(domainId, userId, (tx, domain) => tx.domain.delete({ where: { id: domain.id } }))
}

/** Rechecks domains that are due, then lists the ones the proxy should serve. */
export async function refreshDomains(now = new Date()): Promise<string[]> {
  requireConfigured()
  const before = (ms: number) => new Date(now.getTime() - ms)
  const due = await prisma.domain.findMany({
    where: { OR: [
      { status: "verified", OR: [{ lastCheckedAt: null }, { lastCheckedAt: { lt: before(VERIFIED_RECHECK_MS) } }] },
      {
        status: { not: "verified" },
        createdAt: { gt: before(CLAIM_MS) },
        OR: [{ lastCheckedAt: null }, { lastCheckedAt: { lt: before(PENDING_RECHECK_MS) } }],
      },
    ] },
    orderBy: { lastCheckedAt: { sort: "asc", nulls: "first" } },
    take: RECHECK_BATCH,
    select: { id: true },
  })
  // A removed domain or a failed lookup must not stop the others.
  await Promise.allSettled(due.map(({ id }) => syncDomain(id)))
  const verified = await prisma.domain.findMany({
    where: { status: "verified", verifiedAt: { not: null } },
    orderBy: { domain: "asc" },
    select: { domain: true },
  })
  await probeVerifiedDomains(now)
  await recordDomainSync(now)
  return verified.map(({ domain }) => domain)
}
