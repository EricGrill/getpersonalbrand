import { NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import { prisma } from "@/lib/prisma"
import { AmbiguousEmailError, findUserByEmail } from "@/lib/auth/users"
import { normalizeUsername, validateUsername } from "@/lib/usernames"
import { allowAuthAttempt, RATE_LIMIT_MESSAGE } from "@/lib/auth/limits"
import { emailSchema, normalizeEmail, passwordError, readBody } from "@/lib/auth/validation"
import { sendVerification } from "@/lib/auth/tokens"

export async function POST(req: Request) {
  try {
    const body = await readBody(req)
    const email = normalizeEmail(body.email)
    if (!await allowAuthAttempt("register", req.headers, email)) {
      return NextResponse.json({ error: RATE_LIMIT_MESSAGE }, { status: 429 })
    }
    if (!emailSchema.safeParse(email).success) {
      return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 })
    }
    const username = typeof body.username === "string" ? normalizeUsername(body.username) : ""
    const validation = validateUsername(username)
    if (!validation.ok) {
      return NextResponse.json({ error: validation.error }, { status: 400 })
    }
    const passwordValidation = passwordError(body.password)
    if (passwordValidation) {
      return NextResponse.json({ error: passwordValidation }, { status: 400 })
    }
    if (body.name !== undefined && typeof body.name !== "string") {
      return NextResponse.json({ error: "Enter a valid name." }, { status: 400 })
    }
    const [existingEmail, existingUsername] = await Promise.all([
      findUserByEmail(email),
      prisma.user.findUnique({ where: { username } }),
    ])
    if (existingEmail || existingUsername) {
      return NextResponse.json({ error: existingEmail ? "Email already in use" : "Username already taken" }, { status: 400 })
    }

    const passwordHash = await bcrypt.hash(body.password as string, 12)
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        name: typeof body.name === "string" ? body.name.trim() || null : null,
        username,
        site: {
          create: {
            content: [],
            theme: { primaryColor: "#2563eb", font: "inter", template: "modern" },
            published: false,
          },
        },
      },
    })
    // A delivery outage must not turn an already-created account into a failed registration.
    await sendVerification(user).catch(() => console.error("Verification email could not be sent."))
    return NextResponse.json({ id: user.id, email: user.email, username: user.username })
  } catch (error) {
    if (error instanceof AmbiguousEmailError) {
      return NextResponse.json({ error: "Email already in use" }, { status: 400 })
    }
    if ((error as { code?: string }).code === "P2002") {
      return NextResponse.json({ error: "Email or username already in use." }, { status: 400 })
    }
    console.error("Registration failed.")
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 })
  }
}
