import { describe, expect, it } from "vitest"
import { countryFromHeaders, deviceType, isBot, linksInContent, referrerHost, visitorHash } from "./ingest"

describe("referrerHost", () => {
  it.each([
    ["https://www.google.com/search?q=secret", "www.google.com"],
    ["http://News.YCombinator.com:8080/item?id=1", "news.ycombinator.com"],
    ["https://t.co./abc", "t.co"],
    ["android-app://com.slack/", null],
    ["javascript:alert(1)", null],
    ["not a url", null],
    ["", null],
    [null, null],
  ])("%j → %j", (input, expected) => {
    expect(referrerHost(input)).toBe(expected)
  })
})

describe("countryFromHeaders", () => {
  it("reads only x-vercel-ip-country and accepts two-letter codes", () => {
    expect(countryFromHeaders(new Headers({ "x-vercel-ip-country": "us" }))).toBe("US")
    expect(countryFromHeaders(new Headers({ "x-vercel-ip-country": "XX" }))).toBeNull()
    expect(countryFromHeaders(new Headers({ "x-vercel-ip-country": "USA" }))).toBeNull()
    expect(countryFromHeaders(new Headers({ "accept-language": "de-DE" }))).toBeNull()
  })
})

describe("deviceType", () => {
  it.each([
    ["Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Mobile/15E148", "mobile"],
    ["Mozilla/5.0 (Linux; Android 14; Pixel 8) Chrome/120 Mobile Safari/537.36", "mobile"],
    ["Mozilla/5.0 (Linux; Android 13; SM-X700) Chrome/120 Safari/537.36", "tablet"],
    ["Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) Mobile/15E148", "tablet"],
    ["Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120 Safari/537.36", "desktop"],
    [null, "unknown"],
  ])("%j → %s", (ua, expected) => {
    expect(deviceType(ua)).toBe(expected)
  })
})

describe("isBot", () => {
  it("lets ordinary browsers through", () => {
    expect(isBot("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36")).toBe(false)
    expect(isBot("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17.0 Mobile/15E148 Safari/604.1")).toBe(false)
  })
  it("flags crawlers, previewers and scripts", () => {
    for (const ua of ["Slackbot-LinkExpanding 1.0", "Twitterbot/1.0", "Wget/1.21", "GPTBot/1.0", "short"]) {
      expect(isBot(ua)).toBe(true)
    }
  })
})

describe("visitorHash", () => {
  const base = { ip: "203.0.113.7", userAgent: "UA", siteId: "site-1", salt: "s" }
  it("is stable within a UTC day and changes at midnight, per site and per salt", () => {
    const a = visitorHash({ ...base, date: new Date("2026-11-29T00:00:00Z") })
    expect(visitorHash({ ...base, date: new Date("2026-11-29T23:59:59.999Z") })).toBe(a)
    expect(visitorHash({ ...base, date: new Date("2026-11-30T00:00:00Z") })).not.toBe(a)
    expect(visitorHash({ ...base, siteId: "site-2", date: new Date("2026-11-29T01:00:00Z") })).not.toBe(a)
    expect(visitorHash({ ...base, salt: "other", date: new Date("2026-11-29T01:00:00Z") })).not.toBe(a)
    expect(a).not.toContain(base.ip)
  })
})

describe("linksInContent", () => {
  it("collects link ids from links blocks in arrays or { blocks } objects and ignores junk", () => {
    const block = { type: "links", data: { links: [{ id: "a", label: "A", url: "https://a" }, { label: "no id" }, null] } }
    expect(linksInContent([block, { type: "hero", data: {} }, null])).toEqual([{ id: "a", label: "A", url: "https://a" }])
    expect(linksInContent({ blocks: [block] })).toHaveLength(1)
    expect(linksInContent(null)).toEqual([])
    expect(linksInContent("[]")).toEqual([])
  })
})
