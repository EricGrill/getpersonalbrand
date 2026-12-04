import { createHash, randomBytes } from "node:crypto"
import bcrypt from "bcryptjs"
import { findUserByEmail } from "./users"
import { prisma } from "@/lib/prisma"
import { emailConfigured, sendEmail } from "@/lib/email"

export const RESET_RESPONSE = "If an eligible account exists, a password reset link will be emailed to you."
export const VERIFICATION_RESPONSE = "If your email needs verification, a verification link will be emailed to you."

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex")
}

export function validToken(token: unknown): token is string {
  return typeof token === "string" && /^[a-f0-9]{64}$/.test(token)
}

function tokenLink(path: string, token: string) {
  // Never use request Host headers to build links containing credentials.
  const url = new URL(path, process.env.NEXTAUTH_URL || "https://getpersonalbrand.com")
  url.searchParams.set("token", token)
  return url.toString()
}

export async function sendVerification(user: { id: string; email: string }) {
  if (!emailConfigured()) return
  const token = randomBytes(32).toString("hex")
  await prisma.emailVerificationToken.create({
    data: { userId: user.id, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) },
  })
  await sendEmail({
    to: user.email,
    subject: "Verify your GetPersonalBrand email",
    text: `Verify your email within 24 hours: ${tokenLink("/verify-email", token)}`,
  })
}

export async function requestPasswordReset(email: string) {
  if (!emailConfigured()) return
  const user = await findUserByEmail(email)
  if (!user || user.disabledAt) return
  const token = randomBytes(32).toString("hex")
  await prisma.passwordResetToken.create({
    data: { userId: user.id, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + 60 * 60 * 1000) },
  })
  await sendEmail({
    to: user.email,
    subject: "Reset your GetPersonalBrand password",
    text: `Reset your password within 1 hour: ${tokenLink("/reset-password", token)}\nIf you did not request this, ignore this email.`,
  })
}

export async function resetPassword(token: string, password: string): Promise<boolean> {
  const tokenHash = hashToken(token)
  const passwordHash = await bcrypt.hash(password, 12)
  return prisma.$transaction(async (tx) => {
    const now = new Date()
    const claimed = await tx.passwordResetToken.updateMany({
      where: { tokenHash, usedAt: null, expiresAt: { gt: now }, user: { disabledAt: null } },
      data: { usedAt: now },
    })
    if (claimed.count !== 1) return false
    const record = await tx.passwordResetToken.findUniqueOrThrow({ where: { tokenHash } })
    await tx.user.update({ where: { id: record.userId }, data: { passwordHash, passwordChangedAt: now } })
    return true
  })
}

export async function verifyEmail(token: string): Promise<boolean> {
  const tokenHash = hashToken(token)
  return prisma.$transaction(async (tx) => {
    const now = new Date()
    const claimed = await tx.emailVerificationToken.updateMany({
      where: { tokenHash, usedAt: null, expiresAt: { gt: now }, user: { disabledAt: null } },
      data: { usedAt: now },
    })
    if (claimed.count !== 1) return false
    const record = await tx.emailVerificationToken.findUniqueOrThrow({ where: { tokenHash } })
    await tx.user.update({ where: { id: record.userId }, data: { emailVerified: now } })
    return true
  })
}
