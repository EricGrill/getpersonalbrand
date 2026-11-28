import { NextResponse } from "next/server"
import { allowAuthAttempt, RATE_LIMIT_MESSAGE } from "@/lib/auth/limits"
import { emailSchema, normalizeEmail, readBody } from "@/lib/auth/validation"
import { requestPasswordReset, RESET_RESPONSE } from "@/lib/auth/tokens"

export async function POST(req: Request) {
  try {
    const email = normalizeEmail((await readBody(req)).email)
    if (!await allowAuthAttempt("forgot-password", req.headers, email)) {
      return NextResponse.json({ error: RATE_LIMIT_MESSAGE }, { status: 429 })
    }
    if (emailSchema.safeParse(email).success) {
      // Delivery failures must not reveal whether an account exists.
      await requestPasswordReset(email).catch(() => console.error("Password reset email could not be sent."))
    }
    return NextResponse.json({ message: RESET_RESPONSE })
  } catch {
    return NextResponse.json({ error: "Unable to process this request. Please try again." }, { status: 503 })
  }
}
