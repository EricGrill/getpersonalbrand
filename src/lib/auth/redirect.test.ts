import { describe, expect, it } from "vitest"
import { loginDestination } from "./redirect"

describe("login destination", () => {
  it("preserves local paths, query parameters and fragments", () => {
    expect(loginDestination("/editor?draft=1#preview")).toBe("/editor?draft=1#preview")
  })
  it.each([null, "https://evil.example", "//evil.example", "/\t/evil.example", "/\n/evil.example", "/\\evil.example", "javascript:alert(1)", "/.//evil.example", "/foo/..//evil.example", "/%2e//evil.example"])("rejects unsafe destination %j", (value) => {
    expect(loginDestination(value)).toBe("/dashboard")
  })
})
