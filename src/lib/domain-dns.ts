import { Resolver } from "node:dns/promises"
import { isIPv4 } from "node:net"

export type DnsRecord = { type: "A" | "TXT"; name: string; value: string }

export interface DnsCheck {
  /** The TXT record proves the site owner controls the domain. */
  owned: boolean
  /** Every address of the domain is our server. */
  pointed: boolean
}

export class DnsUnavailable extends Error {}

const ABSENT = new Set(["ENOTFOUND", "ENODATA"])

/** Public address of the server whose proxy gets certificates for customer domains (docs/CUSTOM_DOMAINS.md). */
export function serverIp(): string {
  return process.env.CUSTOM_DOMAIN_IP?.trim() ?? ""
}

export function domainsConfigured(): boolean {
  return isIPv4(serverIp())
}

export function dnsRecords(domain: string, token: string): DnsRecord[] {
  return [
    { type: "A", name: domain, value: serverIp() },
    { type: "TXT", name: `_getpersonalbrand.${domain}`, value: token },
  ]
}

async function answers<T>(query: Promise<T[]>): Promise<T[]> {
  try {
    return await query
  } catch (error) {
    if (ABSENT.has((error as NodeJS.ErrnoException).code ?? "")) return []
    throw new DnsUnavailable("Could not look up this domain. Please try again.")
  }
}

/** Throws DnsUnavailable when there is no definite answer, so an outage never counts as a wrong record. */
export async function checkDns(domain: string, token: string): Promise<DnsCheck> {
  // Public resolvers, not the server's own: the answer must match what visitors and Let's Encrypt see.
  const resolver = new Resolver({ timeout: 2500, tries: 2 })
  resolver.setServers(["1.1.1.1", "8.8.8.8"])
  const [v4, v6, txt] = await Promise.all([
    answers(resolver.resolve4(domain)),
    answers(resolver.resolve6(domain)),
    answers(resolver.resolveTxt(`_getpersonalbrand.${domain}`)),
  ])
  return {
    owned: txt.some((chunks) => chunks.join("").trim() === token),
    // We have no IPv6 address, so any AAAA record sends some visitors elsewhere.
    pointed: v4.length > 0 && v4.every((ip) => ip === serverIp()) && v6.length === 0,
  }
}
