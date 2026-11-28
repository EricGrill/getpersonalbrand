import { NextResponse } from "next/server"
import { findUserByEmail } from "@/lib/auth/users"
import { emailConfigured } from "@/lib/email"
import { allowAuthAttempt, RATE_LIMIT_MESSAGE } from "@/lib/auth/limits"
import { emailSchema, normalizeEmail, readBody } from "@/lib/auth/validation"
import { sendVerification, VERIFICATION_RESPONSE } from "@/lib/auth/tokens"

export async function POST(req: Request) {
  try {
    const email = normalizeEmail((await readBody(req)).email)
    if (!await allowAuthAttempt("resend-verification", req.headers, email)) {
      return NextResponse.json({ error: RATE_LIMIT_MESSAGE }, { status: 429 })
    }
    if (emailConfigured() && emailSchema.safeParse(email).success) {
      try {
        const user = await findUserByEmail(email)
        if (user && !user.emailVerified && !user.disabledAt) await sendVerification(user)
      } catch {
        console.error("Verification email could not be sent.")
      }
    }
    return NextResponse.json({ message: VERIFICATION_RESPONSE })
  } catch {
    return NextResponse.json({ error: "Unable to process this request. Please try again." }, { status: 503 })
  }
}
