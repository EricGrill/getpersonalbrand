import { afterEach, describe, expect, it, vi } from "vitest"
import { register } from "./instrumentation"

const required = {
  DATABASE_URL: "postgresql://test:test@localhost:5432/test",
  NEXTAUTH_SECRET: "test-only-secret",
}

afterEach(() => vi.unstubAllEnvs())

describe("instrumentation", () => {
  it("validates the environment when the Node runtime starts", () => {
    vi.stubEnv("NEXT_RUNTIME", "nodejs")
    vi.stubEnv("DATABASE_URL", required.DATABASE_URL)
    vi.stubEnv("NEXTAUTH_SECRET", required.NEXTAUTH_SECRET)
    vi.stubEnv("NEXT_PUBLIC_APP_DOMAIN", "https://getpersonalbrand.com")

    expect(() => register()).toThrow("NEXT_PUBLIC_APP_DOMAIN must be a bare host")
  })

  it("accepts blank public settings when the Node runtime starts", () => {
    vi.stubEnv("NEXT_RUNTIME", "nodejs")
    vi.stubEnv("DATABASE_URL", required.DATABASE_URL)
    vi.stubEnv("NEXTAUTH_SECRET", required.NEXTAUTH_SECRET)
    vi.stubEnv("NEXT_PUBLIC_APP_DOMAIN", "")
    vi.stubEnv("NEXT_PUBLIC_SITE_URL_MODE", "")

    expect(() => register()).not.toThrow()
  })

  it("does not validate server-only settings in the Edge runtime", () => {
    vi.stubEnv("NEXT_RUNTIME", "edge")
    vi.stubEnv("DATABASE_URL", "")
    vi.stubEnv("NEXTAUTH_SECRET", "")

    expect(() => register()).not.toThrow()
  })
})
