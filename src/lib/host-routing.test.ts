import { describe, expect, it } from "vitest"
import { normalizeHost, resolveHost } from "./host-routing"

const opts = { appDomain: "getpersonalbrand.com", appHosts: "" }
const resolve = (host: string, pathname: string, method = "GET", appHosts = "") =>
  resolveHost(host, pathname, { ...opts, method, appHosts })

describe("normalizeHost", () => {
  it("lowercases and strips ports and trailing dots", () => {
    expect(normalizeHost("Alice.GetPersonalBrand.com:443")).toBe("alice.getpersonalbrand.com")
    expect(normalizeHost("example.com.")).toBe("example.com")
    expect(normalizeHost("[::1]:3000")).toBe("[::1]")
  })
})

describe("resolveHost: app hosts", () => {
  it.each([
    ["apex", "getpersonalbrand.com"],
    ["www", "www.getpersonalbrand.com"],
    ["localhost", "localhost:3000"],
    ["loopback IP", "127.0.0.1:3000"],
    ["vercel preview", "getpersonalbrand-git-feature-ericgrill.vercel.app"],
  ])("%s serves the app", (_label, host) => {
    expect(resolve(host, "/dashboard")).toEqual({ action: "next" })
    expect(resolve(host, "/")).toEqual({ action: "next" })
    expect(resolve(host, "/api/auth/session")).toEqual({ action: "next" })
  })

  it.each([
    "getpersonalbrand.com",
    "www.getpersonalbrand.com",
    "localhost:3000",
    "preview-abc.vercel.app",
  ])("%s rewrites /site/<username> to /s/<username>", (host) => {
    expect(resolve(host, "/site/alice")).toEqual({ action: "rewrite", pathname: "/s/alice" })
    expect(resolve(host, "/site/Alice/")).toEqual({ action: "rewrite", pathname: "/s/alice" })
  })

  it("treats hosts in APP_HOSTS as app hosts", () => {
    expect(resolve("staging.example.org", "/dashboard", "GET", "staging.example.org, other.test"))
      .toEqual({ action: "next" })
    expect(resolve("staging.example.org", "/site/bob", "GET", "staging.example.org"))
      .toEqual({ action: "rewrite", pathname: "/s/bob" })
  })

  it("reads APP_HOSTS and NEXT_PUBLIC_APP_DOMAIN from the environment by default", () => {
    const saved = { ...process.env }
    process.env.NEXT_PUBLIC_APP_DOMAIN = "brand.test"
    process.env.APP_HOSTS = "qa.brand.dev"
    try {
      expect(resolveHost("qa.brand.dev", "/dashboard")).toEqual({ action: "next" })
      expect(resolveHost("alice.brand.test", "/")).toEqual({ action: "rewrite", pathname: "/s/alice" })
    } finally {
      process.env = saved
    }
  })

  it("does not expose the internal render routes directly", () => {
    expect(resolve("getpersonalbrand.com", "/s/alice")).toEqual({ action: "notFound" })
    expect(resolve("getpersonalbrand.com", "/d/example.com")).toEqual({ action: "notFound" })
    expect(resolve("getpersonalbrand.com", "/s/_custom")).toEqual({ action: "notFound" })
  })

  it("rewrites /site/<username>/opengraph-image to the share image route", () => {
    expect(resolve("getpersonalbrand.com", "/site/alice/opengraph-image")).toEqual({
      action: "rewrite",
      pathname: "/s/alice/opengraph-image",
    })
    expect(resolve("localhost:3000", "/site/Alice/opengraph-image/", "HEAD")).toEqual({
      action: "rewrite",
      pathname: "/s/alice/opengraph-image",
    })
    expect(resolve("getpersonalbrand.com", "/site/alice/opengraph-image", "POST")).toEqual({
      action: "notFound",
    })
    expect(resolve("getpersonalbrand.com", "/site/alice/twitter-image")).toEqual({ action: "next" })
    expect(resolve("getpersonalbrand.com", "/site/alice/opengraph-image/x")).toEqual({
      action: "next",
    })
    expect(resolve("getpersonalbrand.com", "/s/alice/opengraph-image")).toEqual({
      action: "notFound",
    })
  })

  it("leaves other /site paths alone", () => {
    expect(resolve("getpersonalbrand.com", "/site")).toEqual({ action: "next" })
    expect(resolve("getpersonalbrand.com", "/site/alice/extra")).toEqual({ action: "next" })
    expect(resolve("getpersonalbrand.com", "/site/%E0%A4%A")).toEqual({ action: "notFound" })
  })
})

describe("resolveHost: app subdomain", () => {
  it("redirects app.<domain> to the apex", () => {
    expect(resolve("app.getpersonalbrand.com", "/dashboard")).toEqual({
      action: "redirect",
      host: "getpersonalbrand.com",
    })
  })
})

describe("resolveHost: username subdomain", () => {
  it("rewrites / to /s/<username>", () => {
    expect(resolve("alice.getpersonalbrand.com", "/")).toEqual({
      action: "rewrite",
      pathname: "/s/alice",
    })
    expect(resolve("Alice.GetPersonalBrand.com:443", "/")).toEqual({
      action: "rewrite",
      pathname: "/s/alice",
    })
  })

  it.each(["admin", "api", "cname", "dashboard"])("returns 404 for reserved subdomain %s", (sub) => {
    expect(resolve(`${sub}.getpersonalbrand.com`, "/")).toEqual({ action: "notFound" })
  })

  it("rewrites /opengraph-image to /s/<username>/opengraph-image", () => {
    expect(resolve("alice.getpersonalbrand.com", "/opengraph-image")).toEqual({
      action: "rewrite",
      pathname: "/s/alice/opengraph-image",
    })
  })

  it("returns 404 for nested or invalid subdomains", () => {
    expect(resolve("a.b.getpersonalbrand.com", "/")).toEqual({ action: "notFound" })
    expect(resolve("-bad.getpersonalbrand.com", "/")).toEqual({ action: "notFound" })
  })
})

describe("resolveHost: custom host", () => {
  it("rewrites / to /d/<host>", () => {
    expect(resolve("www.alice-smith.com", "/")).toEqual({
      action: "rewrite",
      pathname: "/d/www.alice-smith.com",
    })
    expect(resolve("Alice-Smith.com:8443", "/")).toEqual({
      action: "rewrite",
      pathname: "/d/alice-smith.com",
    })
  })

  it("rewrites /opengraph-image to /d/<host>/opengraph-image", () => {
    expect(resolve("Alice-Smith.com", "/opengraph-image")).toEqual({
      action: "rewrite",
      pathname: "/d/alice-smith.com/opengraph-image",
    })
    expect(resolve("alice-smith.com", "/opengraph-image/", "HEAD")).toEqual({
      action: "rewrite",
      pathname: "/d/alice-smith.com/opengraph-image",
    })
  })
})

describe.each([
  ["username subdomain", "alice.getpersonalbrand.com"],
  ["custom host", "alice-smith.com"],
])("resolveHost: tenant host limits (%s)", (_label, host) => {
  it.each([
    "/dashboard",
    "/editor",
    "/settings",
    "/login",
    "/site/alice",
    "/s/alice",
    "/s/alice.png",
    "/d/other-site.com",
    "/d/other-site.com/",
    "/d/www.other-site.com",
    "/api/auth/session",
    "/api/sites/save",
    "/api/auth/signin",
    "/s/alice/opengraph-image",
    "/d/other-site.com/opengraph-image",
    "/site/alice/opengraph-image",
    "/opengraph-image/extra",
    "/twitter-image",
    "/dashboard/opengraph-image",
  ])("returns 404 for %s", (pathname) => {
    expect(resolve(host, pathname)).toEqual({ action: "notFound" })
    expect(resolve(host, pathname, "POST")).toEqual({ action: "notFound" })
  })

  it("refuses non-read methods on /opengraph-image", () => {
    expect(resolve(host, "/opengraph-image", "POST")).toEqual({ action: "notFound" })
    expect(resolve(host, "/opengraph-image", "DELETE")).toEqual({ action: "notFound" })
  })

  it.each(["/_next/static/chunks/app.js", "/favicon.ico", "/images/avatar.png", "/robots.txt", "/release.json"])(
    "serves static asset %s",
    (pathname) => {
      expect(resolve(host, pathname)).toEqual({ action: "next" })
    },
  )

  it.each(["/api/analytics/track", "/api/contact", "/api/reports"])(
    "serves POST %s only",
    (pathname) => {
      expect(resolve(host, pathname, "POST")).toEqual({ action: "next" })
      expect(resolve(host, pathname, "GET")).toEqual({ action: "notFound" })
    },
  )
})
