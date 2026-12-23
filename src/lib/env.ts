import { z } from "zod"

const optionalString = z.preprocess(
  (value) => value === "" ? undefined : value,
  z.string().min(1).optional(),
)

export const envSchema = z.object({
  DATABASE_URL: z.string().url(),
  NEXTAUTH_SECRET: z.string().min(1),
  NEXTAUTH_URL: z.preprocess(
    (value) => value === "" ? undefined : value,
    z.string().url().optional(),
  ),
  NEXT_PUBLIC_APP_DOMAIN: z.string().min(1).default("getpersonalbrand.com"),
  NEXT_PUBLIC_SITE_URL_MODE: z.enum(["path", "subdomain"]).default("path"),
  GOOGLE_CLIENT_ID: optionalString,
  GOOGLE_CLIENT_SECRET: optionalString,
  CUSTOM_DOMAIN_IP: optionalString,
  FILES_S3_BUCKET: optionalString,
  FILES_S3_ACCESS_KEY_ID: optionalString,
  FILES_S3_SECRET_ACCESS_KEY: optionalString,
  RESEND_API_KEY: optionalString,
  EMAIL_FROM: optionalString,
  ADMIN_EMAILS: z.string().optional().transform((value) =>
    (value ?? "").split(",").map((email) => email.trim().toLowerCase()).filter(Boolean),
  ),
  CRON_SECRET: optionalString,
  MARKETING_STATS_TOKEN: optionalString,
  ANALYTICS_SALT: optionalString,
  NAME_AI_URL: optionalString,
  NAME_AI_KEY: optionalString,
  NAME_AI_MODEL: optionalString,
})

export type Env = z.infer<typeof envSchema>

export function parseEnv(source: Record<string, string | undefined>): Env {
  return envSchema.parse(source)
}

// Validate at the server operation boundary, not while Next imports modules to build.
export function getEnv(): Env {
  return parseEnv(process.env)
}
