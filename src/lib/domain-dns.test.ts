import { afterEach, beforeEach, expect, it, vi } from "vitest"
import { checkDns, DnsUnavailable, domainsConfigured } from "./domain-dns"

const dns = vi.hoisted(() => ({ resolve4: vi.fn(), resolve6: vi.fn(), resolveTxt: vi.fn(), setServers: vi.fn() }))
vi.mock("node:dns/promises", () => ({ Resolver: class { constructor() { return dns } } }))

const failure = (code: string) => Object.assign(new Error(code), { code })
beforeEach(() => {
  vi.stubEnv("CUSTOM_DOMAIN_IP", "192.0.2.10")
  dns.resolve4.mockReset().mockResolvedValue(["192.0.2.10"])
  dns.resolve6.mockReset().mockRejectedValue(failure("ENODATA"))
  dns.resolveTxt.mockReset().mockResolvedValue([["other"], ["tok", "en"]])
})
afterEach(() => vi.unstubAllEnvs())

it("accepts the right address and a TXT value split into chunks", async () => {
  expect(await checkDns("example.com", "token")).toEqual({ owned: true, pointed: true })
  expect(dns.resolveTxt).toHaveBeenCalledWith("_getpersonalbrand.example.com")
})
it("rejects extra addresses and IPv6 records", async () => {
  dns.resolve4.mockResolvedValue(["192.0.2.10", "192.0.2.99"])
  expect((await checkDns("example.com", "token")).pointed).toBe(false)
  dns.resolve4.mockResolvedValue(["192.0.2.10"])
  dns.resolve6.mockResolvedValue(["2001:db8::1"])
  expect((await checkDns("example.com", "token")).pointed).toBe(false)
})
it("treats missing records as absent but an outage as unknown", async () => {
  dns.resolve4.mockRejectedValue(failure("ENOTFOUND"))
  dns.resolveTxt.mockRejectedValue(failure("ENOTFOUND"))
  expect(await checkDns("example.com", "token")).toEqual({ owned: false, pointed: false })
  dns.resolve4.mockRejectedValue(failure("ETIMEOUT"))
  await expect(checkDns("example.com", "token")).rejects.toBeInstanceOf(DnsUnavailable)
})
it("is configured only by an IPv4 address", () => {
  expect(domainsConfigured()).toBe(true)
  vi.stubEnv("CUSTOM_DOMAIN_IP", "lando")
  expect(domainsConfigured()).toBe(false)
})
