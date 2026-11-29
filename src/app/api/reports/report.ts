import { z } from "zod"
import { adminEmails } from "@/lib/admin"
import { emailConfigured, sendEmail } from "@/lib/email"
import { prisma } from "@/lib/prisma"
import { clientIp, rateLimit } from "@/lib/rate-limit"
import { appUrl } from "@/lib/site-url"
import { REASON_LABELS, REPORT_REASONS, type ReportReason } from "@/app/report/reasons"

export const REPORT_IP_LIMIT = 5
export const REPORT_IP_WINDOW_SECONDS = 60 * 60
export const REPORT_MAX_BODY_BYTES = 16 * 1024
export const REPORT_NOTICE_SUBJECT = "New abuse report on GetPersonalBrand"

const optionalText = (max: number) =>
  z.preprocess(
    (value) => (typeof value === "string" && value.trim() === "") || value === null ? undefined : value,
    z.string().trim().max(max).refine((value) => !value.includes("\u0000"), "Invalid characters").optional(),
  )

export const reportRequestSchema = z.object({
  site: z.string().trim().toLowerCase().min(1).max(64),
  reason: z.enum(REPORT_REASONS),
  details: optionalText(5000),
  reporterEmail: z.preprocess(
    (value) => (typeof value === "string" && value.trim() === "") || value === null ? undefined : value,
    z.string().trim().max(254).pipe(z.email()).optional(),
  ),
  website: z.string().max(500).optional(),
})

export type ReportResult =
  | { status: 200; body: { ok: true } }
  | { status: 400 | 404 | 413 | 429; body: { error: string } }

const ACCEPTED: ReportResult = { status: 200, body: { ok: true } }

async function readJsonBody(req: Request): Promise<{ ok: true; body: unknown } | { ok: false; status: 400 | 413 }> {
  const declared = Number(req.headers.get("content-length") ?? "0")
  if (Number.isFinite(declared) && declared > REPORT_MAX_BODY_BYTES) return { ok: false, status: 413 }
  let text: string
  try {
    text = await req.text()
  } catch {
    return { ok: false, status: 400 }
  }
  if (new TextEncoder().encode(text).byteLength > REPORT_MAX_BODY_BYTES) return { ok: false, status: 413 }
  try {
    return { ok: true, body: JSON.parse(text) }
  } catch {
    return { ok: false, status: 400 }
  }
}

function honeypotFilled(body: unknown): boolean {
  if (!body || typeof body !== "object") return false
  const website = (body as Record<string, unknown>).website
  if (website === undefined || website === null) return false
  return typeof website !== "string" || website.trim().length > 0
}

type NoticeInput = {
  to: string
  username: string
  reason: ReportReason
  details?: string
  reporterEmail?: string
}

/** Plain-text notice. The subject is fixed; reporter text appears only in the body. */
export function buildReportNotice({ to, username, reason, details, reporterEmail }: NoticeInput) {
  const lines = [
    "Someone reported a GetPersonalBrand site.",
    "",
    `Site: ${username}`,
    `Reason: ${REASON_LABELS[reason]}`,
    `Reporter email: ${reporterEmail ?? "not given"}`,
    "",
    details ?? "(no details)",
    "",
    `Review it: ${appUrl("/admin")}`,
  ]
  return { to, subject: REPORT_NOTICE_SUBJECT, text: lines.join("\n") }
}

export async function handleReportSubmission(req: Request): Promise<ReportResult> {
  const read = await readJsonBody(req)
  if (!read.ok) {
    return read.status === 413
      ? { status: 413, body: { error: "Report is too large." } }
      : { status: 400, body: { error: "Invalid request." } }
  }

  if (honeypotFilled(read.body)) return ACCEPTED

  const parsed = reportRequestSchema.safeParse(read.body)
  if (!parsed.success) {
    return { status: 400, body: { error: "Please choose a reason. Details must be under 5000 characters and the email must be valid." } }
  }
  const { site: username, reason, details, reporterEmail } = parsed.data

  const ipLimit = await rateLimit({
    key: `report:ip:${clientIp(req.headers)}`,
    limit: REPORT_IP_LIMIT,
    windowSeconds: REPORT_IP_WINDOW_SECONDS,
  })
  if (!ipLimit.ok) return { status: 429, body: { error: "Too many reports. Please try again later." } }

  const user = await prisma.user.findUnique({
    where: { username },
    select: { username: true, site: { select: { id: true } } },
  })
  if (!user?.site) return { status: 404, body: { error: "We could not find a site with that address." } }

  await prisma.abuseReport.create({
    data: { siteId: user.site.id, reason, details: details ?? null, reporterEmail: reporterEmail ?? null },
  })

  if (emailConfigured()) {
    for (const to of adminEmails()) {
      try {
        await sendEmail(buildReportNotice({ to, username: user.username, reason, details, reporterEmail }))
      } catch (error) {
        // The report is stored; never log its contents or the reporter's address.
        console.error("Report notice email failed:", error instanceof Error ? error.message : "unknown error")
      }
    }
  }

  return ACCEPTED
}
