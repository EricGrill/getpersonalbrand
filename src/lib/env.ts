import { z } from "zod"

const optionalString = z.preprocess(
  (value) => value === "" ? undefined : value,
  z.string().min(1).optional(),
)

const appHost = z.string().min(1).refine((value) => {
  try {
    const url = new URL(`https://${value}`)
    return value.toLowerCase() === url.host && url.pathname === "/" && !url.search && !url.hash
  } catch {
    return false
  }
}, "NEXT_PUBLIC_APP_DOMAIN must be a bare host, with an optional port and no scheme or path")

export const envSchema = z.object({
  DATABASE_URL: z.string().url(),
  NEXTAUTH_SECRET: z.string().min(1),
  NEXTAUTH_URL: z.preprocess(
    (value) => value === "" ? undefined : value,
    z.string().url().optional(),
  ),
  NEXT_PUBLIC_APP_DOMAIN: z.preprocess(
    (value) => value === "" ? undefined : value,
    appHost.default("getpersonalbrand.com"),
  ),
  NEXT_PUBLIC_SITE_URL_MODE: z.preprocess(
    (value) => value === "" ? undefined : value,
    z.enum(["path", "subdomain"]).default("path"),
  ),
  GOOGLE_CLIENT_ID: optionalString,
  GOOGLE_CLIENT_SECRET: optionalString,
  VERCEL_TOKEN: optionalString,
  VERCEL_PROJECT_ID: optionalString,
  VERCEL_TEAM_ID: optionalString,
  BLOB_READ_WRITE_TOKEN: optionalString,
  RESEND_API_KEY: optionalString,
  EMAIL_FROM: optionalString,
  ADMIN_EMAILS: z.string().optional().transform((value) =>
    (value ?? "").split(",").map((email) => email.trim().toLowerCase()).filter(Boolean),
  ),
  CRON_SECRET: optionalString,
  ANALYTICS_SALT: optionalString,
})

export type Env = z.infer<typeof envSchema>

export function parseEnv(source: Record<string, string | undefined>): Env {
  return envSchema.parse(source)
}

// Validate at the server operation boundary, not while Next imports modules to build.
export function getEnv(): Env {
  return parseEnv(process.env)
}
