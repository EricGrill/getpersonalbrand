import { z } from "zod"
import { adminEmails } from "@/lib/admin"
import { emailConfigured, sendEmail } from "@/lib/email"
import { clientIp, rateLimit } from "@/lib/rate-limit"

export const SUPPORT_NOTICE_SUBJECT = "GetPersonalBrand support request"
export const SUPPORT_IP_LIMIT = 5
export const SUPPORT_IP_WINDOW_SECONDS = 60 * 60
export const SUPPORT_MAX_BODY_BYTES = 16 * 1024

const singleLine = (max: number) =>
  z.string().trim().min(1).max(max).refine((value) => !/[\r\n\u0000]/.test(value), "Must be a single line")

export const supportRequestSchema = z.object({
  name: singleLine(100),
  email: z.string().trim().max(254).pipe(z.email()),
  message: z.string().trim().min(1).max(5000).refine((value) => !value.includes("\u0000"), "Invalid characters"),
  website: z.string().max(500).optional(),
})

export type SupportResult =
  | { status: 200; body: { ok: true } }
  | { status: 400 | 413 | 429 | 503; body: { error: string } }

const ACCEPTED: SupportResult = { status: 200, body: { ok: true } }

export function supportInbox(): string | null {
  const explicit = process.env.SUPPORT_EMAIL?.trim().toLowerCase()
  if (explicit) return explicit
  return adminEmails()[0] ?? null
}

function honeypotFilled(body: unknown): boolean {
  if (!body || typeof body !== "object") return false
  const website = (body as Record<string, unknown>).website
  if (website === undefined || website === null) return false
  return typeof website !== "string" || website.trim().length > 0
}

export async function handleSupportSubmission(req: Request): Promise<SupportResult> {
  const declared = Number(req.headers.get("content-length") ?? "0")
  if (Number.isFinite(declared) && declared > SUPPORT_MAX_BODY_BYTES) {
    return { status: 413, body: { error: "Message is too large." } }
  }
  const text = await req.text().catch(() => "")
  if (new TextEncoder().encode(text).byteLength > SUPPORT_MAX_BODY_BYTES) {
    return { status: 413, body: { error: "Message is too large." } }
  }
  let body: unknown
  try {
    body = JSON.parse(text)
  } catch {
    return { status: 400, body: { error: "Invalid request." } }
  }

  if (honeypotFilled(body)) return ACCEPTED

  const parsed = supportRequestSchema.safeParse(body)
  if (!parsed.success) {
    return { status: 400, body: { error: "Enter your name, a valid email, and a message under 5000 characters." } }
  }

  const ipLimit = await rateLimit({
    key: `support:ip:${clientIp(req.headers)}`,
    limit: SUPPORT_IP_LIMIT,
    windowSeconds: SUPPORT_IP_WINDOW_SECONDS,
  })
  if (!ipLimit.ok) return { status: 429, body: { error: "Too many messages. Please try again later." } }

  const inbox = supportInbox()
  if (!inbox || !emailConfigured()) {
    return { status: 503, body: { error: "Support email is not configured yet. Please try again later." } }
  }

  const { name, email, message } = parsed.data
  await sendEmail({
    to: inbox,
    subject: SUPPORT_NOTICE_SUBJECT,
    text: [`Name: ${name}`, `Email: ${email}`, "", message].join("\n"),
  })
  return ACCEPTED
}
