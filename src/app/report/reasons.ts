// Client-safe: shared by the report form and POST /api/reports.
export const REPORT_REASONS = ["phishing", "impersonation", "spam", "illegal_content", "other"] as const
export type ReportReason = (typeof REPORT_REASONS)[number]

export const REASON_LABELS: Record<ReportReason, string> = {
  phishing: "Phishing or scam",
  impersonation: "Impersonation",
  spam: "Spam",
  illegal_content: "Illegal content",
  other: "Other",
}
