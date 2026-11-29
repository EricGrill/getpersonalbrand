import { prisma } from "@/lib/prisma"
import { normalizeEmail } from "./validation"

export class AmbiguousEmailError extends Error {
  constructor() {
    super("Multiple accounts use this email address. Contact support for help.")
  }
}

export async function findUserByEmail(email: string) {
  // Older registrations stored email casing verbatim. Do not lock those users out
  // or choose an arbitrary account if older records differ only by casing.
  // The singleton IN form compares lowercased literals. Insensitive equals uses
  // ILIKE, which treats valid email characters such as _ and % as wildcards.
  const users = await prisma.user.findMany({
    where: { email: { in: [normalizeEmail(email)], mode: "insensitive" } },
    take: 2,
  })
  if (users.length > 1) throw new AmbiguousEmailError()
  return users[0] ?? null
}
