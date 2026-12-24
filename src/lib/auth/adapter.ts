import { randomBytes } from "node:crypto"
import { PrismaAdapter } from "@auth/prisma-adapter"
import type { Adapter, AdapterAccount, AdapterUser } from "next-auth/adapters"
import { prisma } from "@/lib/prisma"
import { validateUsername } from "@/lib/usernames"
import { findUserByEmail } from "./users"
import { normalizeEmail } from "./validation"

export function usernameFromEmail(email: string): string {
  const base = email.split("@")[0].toLowerCase().replace(/[^a-z0-9-]/g, "")
    .slice(0, 21).replace(/^-+|-+$/g, "")
  return validateUsername(base).ok ? base : "member"
}

// Only the link to the Google account is stored; its access tokens are never needed.
export async function linkOAuthAccount(account: Pick<AdapterAccount, "userId" | "provider" | "providerAccountId"> & { type: string }) {
  const { userId, type, provider, providerAccountId } = account
  await prisma.account.create({ data: { userId, type, provider, providerAccountId } })
}

export function authAdapter(): Adapter {
  return {
    ...PrismaAdapter(prisma) as Adapter,
    linkAccount: linkOAuthAccount,
    getUserByEmail: findUserByEmail,
    async createUser(data: Omit<AdapterUser, "id">) {
      const email = normalizeEmail(data.email)
      const base = usernameFromEmail(email)
      // The unique database constraint also protects simultaneous first sign-ins.
      for (let attempt = 0; attempt < 5; attempt++) {
        const username = attempt === 0 ? base : `${base}-${randomBytes(4).toString("hex")}`
        try {
          return await prisma.user.create({
            data: {
              email,
              name: data.name,
              image: data.image,
              // The signIn callback only lets verified Google emails get this far.
              emailVerified: new Date(),
              username,
              site: { create: { content: [], theme: {}, published: false } },
            },
          })
        } catch (error) {
          const conflict = error as { code?: string; meta?: { target?: string[] } }
          if (conflict.code !== "P2002" || !conflict.meta?.target?.includes("username")) throw error
        }
      }
      throw new Error("Unable to allocate a username. Please try again.")
    },
  }
}
