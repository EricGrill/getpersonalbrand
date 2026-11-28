import { NextResponse } from "next/server"
import { allowAuthAttempt, RATE_LIMIT_MESSAGE } from "@/lib/auth/limits"
import { passwordError, readBody } from "@/lib/auth/validation"
import { resetPassword, validToken } from "@/lib/auth/tokens"

export async function POST(req: Request) {
  try {
    if (!await allowAuthAttempt("reset-password", req.headers)) {
      return NextResponse.json({ error: RATE_LIMIT_MESSAGE }, { status: 429 })
    }
    const { token, password } = await readBody(req)
    if (!validToken(token)) {
      return NextResponse.json({ error: "This reset link is invalid or expired. Request a new link." }, { status: 400 })
    }
    const error = passwordError(password)
    if (error) return NextResponse.json({ error }, { status: 400 })
    if (!await resetPassword(token, password as string)) {
      return NextResponse.json({ error: "This reset link is invalid or expired. Request a new link." }, { status: 400 })
    }
    return NextResponse.json({ message: "Password updated. Sign in with your new password." })
  } catch {
    return NextResponse.json({ error: "Unable to reset your password. Please try again." }, { status: 503 })
  }
}
