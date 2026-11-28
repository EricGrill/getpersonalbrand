import { randomBytes } from "node:crypto"
import { PrismaAdapter } from "@auth/prisma-adapter"
import type { Adapter, AdapterUser } from "next-auth/adapters"
import { prisma } from "@/lib/prisma"
import { validateUsername } from "@/lib/usernames"
import { findUserByEmail } from "./users"
import { normalizeEmail } from "./validation"

export function usernameFromEmail(email: string): string {
  const base = email.split("@")[0].toLowerCase().replace(/[^a-z0-9-]/g, "")
    .slice(0, 21).replace(/^-+|-+$/g, "")
  return validateUsername(base).ok ? base : "member"
}

export function authAdapter(): Adapter {
  return {
    ...PrismaAdapter(prisma) as Adapter,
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
              emailVerified: data.emailVerified,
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
