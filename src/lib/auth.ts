import { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import GoogleProvider from "next-auth/providers/google"
import { authAdapter } from "./auth/adapter"
import { authenticateCredentials } from "./auth/credentials"
import { prisma } from "./prisma"
import { AmbiguousEmailError, findUserByEmail } from "./auth/users"

export const authOptions: NextAuthOptions = {
  adapter: authAdapter(),
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, req) {
        const headers = new Headers()
        for (const [name, value] of Object.entries(req.headers ?? {})) {
          if (typeof value === "string") headers.set(name, value)
          else if (Array.isArray(value)) headers.set(name, value.join(","))
        }
        return authenticateCredentials(credentials, headers)
      },
    }),
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? [
          GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          }),
        ]
      : []),
  ],
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async signIn({ user }) {
      const existing = await prisma.user.findUnique({ where: { id: user.id } })
      if (existing?.disabledAt) return false
      try {
        const emailUser = user.email ? await findUserByEmail(user.email) : null
        return !emailUser?.disabledAt
      } catch (error) {
        if (error instanceof AmbiguousEmailError) return false
        throw error
      }
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.username = user.username
        return token
      }
      if (typeof token.id === "string" && token.id) {
        const existing = await prisma.user.findUnique({
          where: { id: token.id },
          select: { username: true, disabledAt: true },
        })
        if (existing && !existing.disabledAt) token.username = existing.username
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string
        session.user.username = token.username as string
      }
      return session
    },
  },
  pages: {
    signIn: "/login",
    newUser: "/onboarding",
  },
}
