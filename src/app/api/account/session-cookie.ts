import { NextRequest, NextResponse } from "next/server"
import { encode, getToken, type JWT } from "next-auth/jwt"
import { AccountError } from "./http"

const MAX_AGE_SECONDS = 30 * 24 * 60 * 60
const CHUNK_SIZE = 4096 - 163

function secureSessionCookie() {
  return process.env.NEXTAUTH_URL?.startsWith("https://") ?? Boolean(process.env.VERCEL)
}

export function sessionCookieName() {
  return secureSessionCookie() ? "__Secure-next-auth.session-token" : "next-auth.session-token"
}

function sessionSecret() {
  const secret = process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET
  if (!secret) throw new AccountError("Account settings are unavailable right now.", 500)
  return secret
}

function asNextRequest(req: Request) {
  return req instanceof NextRequest ? req : new NextRequest(req.url, { headers: req.headers })
}

function claimsFrom(token: JWT, patch: { username?: string; name?: string | null }) {
  const claims: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(token)) {
    if (key === "iat" || key === "exp" || key === "jti" || key === "nbf") continue
    claims[key] = value
  }
  if (patch.username !== undefined) claims.username = patch.username
  if ("name" in patch) {
    if (patch.name) claims.name = patch.name
    else delete claims.name
  }
  return claims
}

function pieces(name: string, value: string) {
  if (value.length <= CHUNK_SIZE) return [{ name, value }]
  const count = Math.ceil(value.length / CHUNK_SIZE)
  return Array.from({ length: count }, (_, index) => ({
    name: `${name}.${index}`,
    value: value.slice(index * CHUNK_SIZE, (index + 1) * CHUNK_SIZE),
  }))
}

function cookieOptions(expires: Date) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    secure: secureSessionCookie(),
    expires,
  }
}

// auth.ts copies username into the JWT only when signing in. Reissue the
// session cookie so the nav and siteUrl() use the new username immediately.
export async function readSessionToken(req: Request) {
  const nextReq = asNextRequest(req)
  const secret = sessionSecret()
  const secureCookie = secureSessionCookie()
  const token = await getToken({ req: nextReq, secret, secureCookie, cookieName: sessionCookieName() })
  if (!token) throw new AccountError("Sign in again to continue.", 401)
  return token
}

export async function writeSessionToken(req: Request, response: NextResponse, token: JWT, patch: { username?: string; name?: string | null }) {
  const nextReq = asNextRequest(req)
  const secret = sessionSecret()
  const cookieName = sessionCookieName()
  const value = await encode({ token: claimsFrom(token, patch) as JWT, secret, maxAge: MAX_AGE_SECONDS })
  const expires = new Date(Date.now() + MAX_AGE_SECONDS * 1000)
  const options = cookieOptions(expires)
  const nextPieces = pieces(cookieName, value)
  const stale = new Set(
    nextReq.cookies.getAll()
      .map((cookie) => cookie.name)
      .filter((name) => name === cookieName || name.startsWith(`${cookieName}.`)),
  )
  for (const piece of nextPieces) stale.delete(piece.name)
  for (const name of stale) {
    response.cookies.set({ name, value: "", ...options, maxAge: 0, expires: new Date(0) })
  }
  for (const piece of nextPieces) response.cookies.set({ ...piece, ...options })
}

export function clearSessionCookie(req: Request, response: NextResponse) {
  const nextReq = asNextRequest(req)
  const cookieName = sessionCookieName()
  const options = cookieOptions(new Date(0))
  const names = new Set<string>([cookieName])
  for (const cookie of nextReq.cookies.getAll()) {
    if (cookie.name === cookieName || cookie.name.startsWith(`${cookieName}.`)) names.add(cookie.name)
  }
  for (const name of names) response.cookies.set({ name, value: "", ...options, maxAge: 0 })
}
