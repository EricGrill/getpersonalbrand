import { describe, expect, it, vi } from "vitest"
import { CERTIFICATE_PENDING, probeFailureMessage, probeHttps } from "./domain-probe"

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } })
}

describe("probeHttps", () => {
  it("accepts this app's release.json over HTTPS", async () => {
    const fetcher = vi.fn().mockResolvedValue(jsonResponse({ sha: "a".repeat(40) }))
    await expect(probeHttps("example.com", fetcher)).resolves.toEqual({ ok: true })
    expect(fetcher).toHaveBeenCalledWith("https://example.com/release.json", expect.objectContaining({
      method: "GET", redirect: "manual",
    }))
  })

  it("rejects a response that is not this site", async () => {
    const fetcher = vi.fn().mockResolvedValue(jsonResponse({ hello: "world" }))
    await expect(probeHttps("example.com", fetcher)).resolves.toMatchObject({ ok: false })
  })

  it("does not follow redirects", async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(null, { status: 302, headers: { Location: "https://evil.example" } }))
    await expect(probeHttps("example.com", fetcher)).resolves.toMatchObject({
      ok: false, error: expect.stringContaining("redirected"),
    })
  })

  it("explains a missing certificate in plain language", async () => {
    const fetcher = vi.fn().mockRejectedValue(Object.assign(new Error("fetch failed"), {
      cause: Object.assign(new Error("unable to verify the first certificate"), { code: "UNABLE_TO_VERIFY_LEAF_SIGNATURE" }),
    }))
    await expect(probeHttps("example.com", fetcher)).resolves.toEqual({ ok: false, error: CERTIFICATE_PENDING })
  })

  it("refuses to fetch an invalid hostname", async () => {
    const fetcher = vi.fn()
    await expect(probeHttps("https://example.com", fetcher)).resolves.toMatchObject({ ok: false })
    expect(fetcher).not.toHaveBeenCalled()
  })
})

it("maps TLS failures to the certificate retry message", () => {
  expect(probeFailureMessage(new Error("certificate has expired"))).toBe(CERTIFICATE_PENDING)
})
