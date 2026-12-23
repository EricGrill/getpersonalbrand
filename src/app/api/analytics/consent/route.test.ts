import { expect, it } from "vitest"
import { resolveHost } from "@/lib/host-routing"
import { GET } from "./route"

it.each([
  ["8.8.8.8", false],
  ["2600::1", false],
  ["53.0.0.1", true],
  ["2a02:2e0::1", true],
  ["81.2.69.142", true],
  ["8.8.8.8, 53.0.0.1", true],
  ["10.0.0.1", true],
  ["unknown", true],
  ["", true],
])("returns only a private consent decision for %s", async (address, required) => {
  const headers = new Headers({ "x-vercel-ip-country": "US" })
  if (address) headers.set("x-forwarded-for", address)
  const response = GET(new Request("https://getpersonalbrand.com/api/analytics/consent", { headers }))
  expect(response.headers.get("cache-control")).toBe("private, no-store")
  expect(await response.json()).toEqual({ required })
})

it.each(["alice.getpersonalbrand.com", "alice.example"])("keeps GA endpoints off %s", (host) => {
  for (const path of ["/api/analytics/consent", "/api/analytics/frame"]) {
    expect(resolveHost(host, path)).toEqual({ action: "notFound" })
  }
})
