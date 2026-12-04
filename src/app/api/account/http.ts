import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { readBody } from "@/lib/auth/validation"

export class AccountError extends Error {
  constructor(message: string, public readonly status = 400) {
    super(message)
    this.name = "AccountError"
  }
}

const noStore = { "Cache-Control": "no-store" }

export function accountJson(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: noStore })
}

export function accountFailure(error: unknown) {
  if (error instanceof AccountError) return accountJson({ error: error.message }, error.status)
  console.error("Account request failed.")
  return accountJson({ error: "Something went wrong" }, 500)
}

export async function requireUserId() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) throw new AccountError("Unauthorized", 401)
  return session.user.id
}

export async function accountBody(req: Request) {
  return readBody(req)
}
