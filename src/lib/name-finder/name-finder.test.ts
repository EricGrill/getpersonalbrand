import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { findNames } from "."
import { parseNames } from "./ai"
import { checkDomains, TLDS } from "./availability"
import { nameRequestSchema, scoreName, toIdeas, toSlug, wordplayNames } from "./names"

const request = nameRequestSchema.parse({ description: "Mobile dog grooming in Lancaster" })
const fetchMock = vi.fn()

beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal("fetch", fetchMock)
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

const reply = (names: unknown) =>
  new Response(JSON.stringify({ choices: [{ message: { content: JSON.stringify({ names }) } }] }))

describe("names", () => {
  it("turns names into domain labels", () => {
    expect(toSlug("Paw Haven!")).toBe("pawhaven")
    expect(toSlug("pawhaven.com")).toBe("pawhaven")
    expect(toSlug("Café Senda")).toBe("cafesenda")
  })
  it("scores easy names above awkward ones", () => {
    expect(scoreName("pawhaven")).toBeGreaterThan(scoreName("xkrtbdgroomingservice"))
  })
  it("drops duplicates, names already shown, and unusable names", () => {
    const raw = ["Tidytail", "tidy tail", "Pawhaven", "!!", "a".repeat(30)].map((name) => ({ name, reason: "" }))
    expect(toIdeas(raw, ["pawhaven"]).map((idea) => idea.slug)).toEqual(["tidytail"])
  })
  it("mixes the visitor's words and skips names already shown", () => {
    const first = wordplayNames(request)
    expect(first.length).toBeGreaterThan(20)
    expect(wordplayNames({ ...request, avoid: [first[0].name] })[0].name).not.toBe(first[0].name)
  })
  it("rejects empty and oversized briefs", () => {
    expect(nameRequestSchema.safeParse({ description: " " }).success).toBe(false)
    expect(nameRequestSchema.safeParse({ description: "a".repeat(501) }).success).toBe(false)
  })
})

describe("parseNames", () => {
  it("accepts fenced JSON and drops malformed entries", () => {
    expect(parseNames('```json\n{"names":[{"name":"Tidytail","reason":"Clean"},{"x":1},null]}\n```')).toEqual([
      { name: "Tidytail", reason: "Clean" },
    ])
  })
  it("throws when there is no list", () => {
    expect(() => parseNames("sorry")).toThrow()
    expect(() => parseNames('{"names":"none"}')).toThrow()
  })
})

describe("refusals", () => {
  it("never falls back to word mixing for a refused brief", async () => {
    vi.stubEnv("NAME_AI_URL", "http://ai.test/v1")
    fetchMock.mockImplementation(async () => new Response(JSON.stringify({ choices: [{ message: { content: '{"refused":true}' } }] })))
    await expect(findNames(request)).rejects.toThrow("can't suggest names")
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
  it("skips the AI once its daily allowance is spent", async () => {
    vi.stubEnv("NAME_AI_URL", "http://ai.test/v1")
    fetchMock.mockImplementation(async () => new Response("", { status: 404 }))
    expect((await findNames(request, false)).source).toBe("basic")
    expect(fetchMock.mock.calls.some(([url]) => String(url).startsWith("http://ai.test"))).toBe(false)
  })
})

describe("checkDomains", () => {
  it("maps 200 to taken, 404 to available and everything else to unknown", async () => {
    fetchMock.mockImplementation(async (url: string) => {
      if (url.endsWith(".com")) return new Response("{}", { status: 200 })
      if (url.endsWith(".ai")) return new Response("", { status: 404 })
      if (url.endsWith(".net")) return new Response("", { status: 429 })
      throw new Error("network down")
    })
    const result = await checkDomains(["mappingcase"])
    expect(result.get("mappingcase")!.map((item) => item.status)).toEqual(["taken", "available", "unknown", "unknown"])
  })
  it("remembers answers but asks again after an unknown one", async () => {
    fetchMock.mockImplementation(async () => new Response("", { status: 500 }))
    await checkDomains(["cachecase"])
    fetchMock.mockImplementation(async () => new Response("", { status: 404 }))
    await checkDomains(["cachecase"])
    await checkDomains(["cachecase"])
    expect(fetchMock).toHaveBeenCalledTimes(TLDS.length * 2)
  })
})

describe("findNames", () => {
  it("puts names with an open .com first", async () => {
    vi.stubEnv("NAME_AI_URL", "http://ai.test/v1")
    fetchMock.mockImplementation(async (url: string) => {
      if (url.startsWith("http://ai.test")) return reply([{ name: "Takenone", reason: "" }, { name: "Openone", reason: "" }])
      return new Response("", { status: url.includes("openone") ? 404 : 200 })
    })
    const result = await findNames(request)
    expect(result.source).toBe("ai")
    expect(result.names.map((item) => item.slug)).toEqual(["openone", "takenone"])
  })
  it("falls back to word mixing when the AI server fails", async () => {
    vi.stubEnv("NAME_AI_URL", "http://ai.test/v1")
    vi.spyOn(console, "error").mockImplementation(() => {})
    fetchMock.mockImplementation(async (url: string) => {
      if (url.startsWith("http://ai.test")) throw new Error("offline")
      return new Response("", { status: 404 })
    })
    const result = await findNames(request)
    expect(result.source).toBe("basic")
    expect(result.names).toHaveLength(10)
  })
})
