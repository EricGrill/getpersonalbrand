import { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import GoogleProvider, { type GoogleProfile } from "next-auth/providers/google"
import { authAdapter, linkOAuthAccount } from "./auth/adapter"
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
    async signIn({ user, account, profile }) {
      const existing = await prisma.user.findUnique({ where: { id: user.id } })
      if (existing?.disabledAt) return false
      try {
        const emailUser = user.email ? await findUserByEmail(user.email) : null
        if (emailUser?.disabledAt) return false
        if (account?.provider !== "google") return true
        if ((profile as GoogleProfile | undefined)?.email_verified !== true) return false
        if (!emailUser) return true

        const { type, provider, providerAccountId } = account
        const linked = await prisma.account.findUnique({
          where: { provider_providerAccountId: { provider, providerAccountId } },
        })
        if (linked) return true
        // Anyone can register a password account with someone else's email. Only join
        // the two when the password account has proven it owns the address as well.
        if (!emailUser.emailVerified) return "/login?error=EmailNotVerified"
        await linkOAuthAccount({ userId: emailUser.id, type, provider, providerAccountId })
        return true
      } catch (error) {
        if (error instanceof AmbiguousEmailError) return false
        throw error
      }
    },
    async jwt({ token, user, trigger }) {
      if (user) {
        token.id = user.id
        token.username = user.username
      } else if (trigger === "update") {
        // Onboarding can change the username; always reread it instead of trusting the client.
        const current = await prisma.user.findUnique({ where: { id: token.id }, select: { username: true } })
        if (current) token.username = current.username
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
    error: "/login",
    newUser: "/onboarding",
  },
}
