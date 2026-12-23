import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { confirmPublicSiteLive } from "./public-site"

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn())
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe("confirmPublicSiteLive", () => {
  it("accepts a published username page and custom domain that expose the publish marker", async () => {
    vi.mocked(fetch).mockImplementation(async (input) => {
      const url = String(input)
      if (url === "https://getpersonalbrand.com/site/alice" || url === "https://alice.example.com/") {
        return new Response('<meta name="gpb-published-at" content="2026-12-23T10:00:00.000Z" />', { status: 200 })
      }
      return new Response("missing", { status: 404 })
    })

    await expect(confirmPublicSiteLive({
      username: "alice",
      domains: ["alice.example.com"],
      published: true,
    })).resolves.toBe(true)
    expect(fetch).toHaveBeenCalledWith("https://getpersonalbrand.com/site/alice", expect.objectContaining({ cache: "no-store" }))
    expect(fetch).toHaveBeenCalledWith("https://alice.example.com/", expect.objectContaining({ cache: "no-store" }))
  })

  it("requires a 404 on the username page and custom domain after unpublish", async () => {
    vi.mocked(fetch).mockResolvedValue(new Response("gone", { status: 404 }))

    await expect(confirmPublicSiteLive({
      username: "alice",
      domains: ["alice.example.com"],
      published: false,
    })).resolves.toBe(true)
  })

  it("returns false when a cached public page is still visible after unpublish", async () => {
    vi.mocked(fetch).mockImplementation(async (input) => {
      if (String(input).includes("alice.example.com")) {
        return new Response('<meta name="gpb-published-at" content="2026-12-23T10:00:00.000Z" />', { status: 200 })
      }
      return new Response("gone", { status: 404 })
    })

    await expect(confirmPublicSiteLive({
      username: "alice",
      domains: ["alice.example.com"],
      published: false,
    })).resolves.toBe(false)
  })
})
