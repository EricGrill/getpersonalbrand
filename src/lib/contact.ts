import { z } from "zod"
import { emailConfigured, sendEmail } from "./email"
import { prisma } from "./prisma"
import { clientIp, rateLimit } from "./rate-limit"

export const CONTACT_IP_LIMIT = 5
export const CONTACT_IP_WINDOW_SECONDS = 60 * 60
export const CONTACT_SITE_LIMIT = 50
export const CONTACT_SITE_WINDOW_SECONDS = 24 * 60 * 60
export const CONTACT_MAX_BODY_BYTES = 16 * 1024

export const CONTACT_NOTICE_SUBJECT = "New message from your GetPersonalBrand site"
export const CONTACT_NOTICE_MAX_ATTEMPTS = 3
export const CONTACT_NOTICE_RETRY_DELAYS_MS = [15 * 60 * 1000, 45 * 60 * 1000] as const
const CONTACT_NOTICE_RETRY_BATCH = 50

const singleLine = (max: number) =>
  z
    .string()
    .trim()
    .min(1)
    .max(max)
    .refine((value) => !/[\r\n\u0000]/.test(value), "Must be a single line")

export const contactRequestSchema = z.object({
  siteId: z.string().trim().min(1).max(64),
  name: singleLine(100),
  email: z.string().trim().max(254).pipe(z.email()),
  message: z
    .string()
    .trim()
    .min(1)
    .max(5000)
    .refine((value) => !value.includes("\u0000"), "Invalid characters"),
  website: z.string().max(500).optional(),
})

export type ContactRequest = z.infer<typeof contactRequestSchema>

export type ContactResult =
  | { status: 200; body: { ok: true } }
  | { status: 400 | 404 | 413 | 429; body: { error: string } }

const ACCEPTED: ContactResult = { status: 200, body: { ok: true } }

/** A filled honeypot is accepted and dropped so bots learn nothing. */
export function honeypotFilled(body: unknown): boolean {
  if (!body || typeof body !== "object") return false
  const website = (body as Record<string, unknown>).website
  if (website === undefined || website === null) return false
  return typeof website !== "string" || website.trim().length > 0
}

/** True when the published snapshot has a contact block with the form switched on. */
export function publishedContentShowsForm(publishedContent: unknown): boolean {
  if (!Array.isArray(publishedContent)) return false
  return publishedContent.some((block) => {
    if (!block || typeof block !== "object") return false
    const { type, data } = block as { type?: unknown; data?: unknown }
    return (
      type === "contact" &&
      !!data &&
      typeof data === "object" &&
      (data as { showForm?: unknown }).showForm === true
    )
  })
}

type NoticeInput = {
  ownerEmail: string
  name: string
  email: string
  message: string
  appUrl?: string
}

/**
 * Plain-text owner notice. Visitor text appears only in the body; the subject is
 * fixed and the visitor's address is only the validated reply-to value.
 */
export function buildContactNotice({ ownerEmail, name, email, message, appUrl }: NoticeInput) {
  const lines = [
    "Someone sent you a message through the contact form on your GetPersonalBrand site.",
    "",
    `Name: ${name}`,
    `Email: ${email}`,
    "",
    message,
    "",
    "Reply to this email to answer them directly.",
  ]
  if (appUrl) lines.push(`Manage your messages: ${appUrl}/messages`)
  return {
    to: ownerEmail,
    subject: CONTACT_NOTICE_SUBJECT,
    text: lines.join("\n"),
    // Resend's REST field. email.ts forwards extra fields to the provider body.
    reply_to: email,
  }
}

function appBaseUrl(): string | undefined {
  const raw = process.env.NEXTAUTH_URL?.trim()
  if (!raw) return undefined
  try {
    const url = new URL(raw)
    return url.protocol === "https:" || url.protocol === "http:" ? url.origin : undefined
  } catch {
    return undefined
  }
}

async function readJsonBody(req: Request): Promise<{ ok: true; body: unknown } | { ok: false; status: 400 | 413 }> {
  const declared = Number(req.headers.get("content-length") ?? "0")
  if (Number.isFinite(declared) && declared > CONTACT_MAX_BODY_BYTES) return { ok: false, status: 413 }
  let text: string
  try {
    text = await req.text()
  } catch {
    return { ok: false, status: 400 }
  }
  if (new TextEncoder().encode(text).byteLength > CONTACT_MAX_BODY_BYTES) return { ok: false, status: 413 }
  try {
    return { ok: true, body: JSON.parse(text) }
  } catch {
    return { ok: false, status: 400 }
  }
}

const NOT_ACCEPTING: ContactResult = {
  status: 404,
  body: { error: "This site is not accepting messages." },
}

export async function handleContactSubmission(req: Request): Promise<ContactResult> {
  const read = await readJsonBody(req)
  if (!read.ok) {
    return read.status === 413
      ? { status: 413, body: { error: "Message is too large." } }
      : { status: 400, body: { error: "Invalid request." } }
  }

  if (honeypotFilled(read.body)) return ACCEPTED

  const parsed = contactRequestSchema.safeParse(read.body)
  if (!parsed.success) {
    return { status: 400, body: { error: "Please provide your name, a valid email and a message." } }
  }
  const { siteId, name, email, message } = parsed.data

  const ipLimit = await rateLimit({
    key: `contact:ip:${clientIp(req.headers)}`,
    limit: CONTACT_IP_LIMIT,
    windowSeconds: CONTACT_IP_WINDOW_SECONDS,
  })
  if (!ipLimit.ok) {
    return { status: 429, body: { error: "Too many messages. Please try again later." } }
  }

  const site = await prisma.site.findUnique({
    where: { id: siteId },
    select: {
      id: true,
      published: true,
      suspendedAt: true,
      publishedContent: true,
      user: { select: { email: true, disabledAt: true } },
    },
  })
  if (
    !site ||
    !site.published ||
    site.suspendedAt ||
    site.user.disabledAt ||
    !publishedContentShowsForm(site.publishedContent)
  ) {
    return NOT_ACCEPTING
  }

  const siteLimit = await rateLimit({
    key: `contact:site:${site.id}`,
    limit: CONTACT_SITE_LIMIT,
    windowSeconds: CONTACT_SITE_WINDOW_SECONDS,
  })
  if (!siteLimit.ok) {
    return { status: 429, body: { error: "This site has received too many messages today. Please try again tomorrow." } }
  }

  const canSendNotice = emailConfigured() && Boolean(site.user.email)
  const saved = await prisma.contactMessage.create({
    data: {
      siteId: site.id,
      name,
      email,
      message,
      noticeStatus: canSendNotice ? "failed" : "skipped",
      noticeAttempts: canSendNotice ? 1 : 0,
      noticeNextAttemptAt: canSendNotice ? new Date(Date.now() + CONTACT_NOTICE_RETRY_DELAYS_MS[0]) : null,
    },
  })

  if (canSendNotice && site.user.email) {
    try {
      const result = await sendEmail(
        buildContactNotice({ ownerEmail: site.user.email, name, email, message, appUrl: appBaseUrl() }),
      )
      await prisma.contactMessage.update({
        where: { id: saved.id },
        data: result.sent
          ? { noticeStatus: "sent", noticeSentAt: new Date(), noticeNextAttemptAt: null }
          : { noticeStatus: "skipped", noticeAttempts: 0, noticeNextAttemptAt: null },
      })
    } catch (error) {
      // The message is stored; never log its contents or the visitor's address.
      console.error("Contact notice email failed:", error instanceof Error ? error.message : "unknown error")
    }
  }

  return ACCEPTED
}

export async function retryContactNotices(now = new Date()) {
  const due = await prisma.contactMessage.findMany({
    where: {
      noticeStatus: "failed",
      noticeAttempts: { gt: 0, lt: CONTACT_NOTICE_MAX_ATTEMPTS },
      noticeNextAttemptAt: { lte: now },
    },
    orderBy: { noticeNextAttemptAt: "asc" },
    take: CONTACT_NOTICE_RETRY_BATCH,
    select: {
      id: true,
      name: true,
      email: true,
      message: true,
      noticeAttempts: true,
      noticeNextAttemptAt: true,
      site: { select: { user: { select: { email: true } } } },
    },
  })
  const summary = { attempted: 0, sent: 0, failed: 0, skipped: 0 }

  for (const message of due) {
    const attempts = message.noticeAttempts + 1
    const nextAttemptAt = attempts < CONTACT_NOTICE_MAX_ATTEMPTS
      ? new Date(now.getTime() + CONTACT_NOTICE_RETRY_DELAYS_MS[attempts - 1])
      : null
    const claimed = await prisma.contactMessage.updateMany({
      where: {
        id: message.id,
        noticeStatus: "failed",
        noticeAttempts: message.noticeAttempts,
        noticeNextAttemptAt: message.noticeNextAttemptAt,
      },
      data: { noticeAttempts: attempts, noticeNextAttemptAt: nextAttemptAt },
    })
    if (claimed.count === 0) continue
    summary.attempted += 1

    const ownerEmail = message.site.user.email
    if (!emailConfigured() || !ownerEmail) {
      await prisma.contactMessage.updateMany({
        where: { id: message.id, noticeAttempts: attempts },
        data: { noticeStatus: "skipped", noticeAttempts: 0, noticeNextAttemptAt: null },
      })
      summary.skipped += 1
      continue
    }

    try {
      const result = await sendEmail(buildContactNotice({
        ownerEmail,
        name: message.name,
        email: message.email,
        message: message.message,
        appUrl: appBaseUrl(),
      }))
      await prisma.contactMessage.updateMany({
        where: { id: message.id, noticeAttempts: attempts },
        data: result.sent
          ? { noticeStatus: "sent", noticeSentAt: new Date(), noticeNextAttemptAt: null }
          : { noticeStatus: "skipped", noticeAttempts: 0, noticeNextAttemptAt: null },
      })
      if (result.sent) summary.sent += 1
      else summary.skipped += 1
    } catch (error) {
      summary.failed += 1
      console.error("Contact notice retry failed:", error instanceof Error ? error.message : "unknown error")
    }
  }

  return summary
}

/* ---------- Owner inbox ---------- */

const ownedBy = (userId: string) => ({ site: { userId } })

export function listMessagesForUser(userId: string) {
  return prisma.contactMessage.findMany({
    where: ownedBy(userId),
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    select: { id: true, name: true, email: true, message: true, createdAt: true, readAt: true, noticeStatus: true },
    take: 500,
  })
}

export function countUnreadMessagesForUser(userId: string) {
  return prisma.contactMessage.count({ where: { ...ownedBy(userId), readAt: null } })
}

/** Returns false when the message does not exist or belongs to someone else. */
export async function setMessageReadForUser(userId: string, id: string, read: boolean): Promise<boolean> {
  const result = await prisma.contactMessage.updateMany({
    where: { id, ...ownedBy(userId) },
    data: { readAt: read ? new Date() : null },
  })
  return result.count > 0
}

/** Returns false when the message does not exist or belongs to someone else. */
export async function deleteMessageForUser(userId: string, id: string): Promise<boolean> {
  const result = await prisma.contactMessage.deleteMany({ where: { id, ...ownedBy(userId) } })
  return result.count > 0
}

export const messageUpdateSchema = z.strictObject({ read: z.boolean() })
