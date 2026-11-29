import { z } from "zod"

export function normalizeEmail(value: unknown): string {
  return typeof value === "string" ? value.trim().toLowerCase() : ""
}

export const emailSchema = z.email({ pattern: z.regexes.html5Email }).max(254)

export function passwordError(password: unknown): string | null {
  if (typeof password !== "string" || password.length < 10) {
    return "Password must be at least 10 characters."
  }
  if (Buffer.byteLength(password, "utf8") > 72) {
    return "Password must be at most 72 bytes."
  }
  return null
}

export async function readBody(req: Request): Promise<Record<string, unknown>> {
  const body = await req.json().catch(() => null)
  return body && typeof body === "object" && !Array.isArray(body) ? body : {}
}
