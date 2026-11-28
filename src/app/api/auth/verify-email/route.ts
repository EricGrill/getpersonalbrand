import { NextResponse } from "next/server"
import { allowAuthAttempt, RATE_LIMIT_MESSAGE } from "@/lib/auth/limits"
import { readBody } from "@/lib/auth/validation"
import { validToken, verifyEmail } from "@/lib/auth/tokens"

export async function POST(req: Request) {
  try {
    if (!await allowAuthAttempt("verify-email", req.headers)) {
      return NextResponse.json({ error: RATE_LIMIT_MESSAGE }, { status: 429 })
    }
    const { token } = await readBody(req)
    if (!validToken(token) || !await verifyEmail(token)) {
      return NextResponse.json({ error: "This verification link is invalid or expired. Request a new link." }, { status: 400 })
    }
    return NextResponse.json({ message: "Email verified. You can continue to your account." })
  } catch {
    return NextResponse.json({ error: "Unable to verify your email. Please try again." }, { status: 503 })
  }
}
