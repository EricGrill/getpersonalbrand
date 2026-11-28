import bcrypt from "bcryptjs"
import { findUserByEmail } from "./users"
import { allowAuthAttempt, RATE_LIMIT_MESSAGE } from "./limits"
import { emailSchema, normalizeEmail } from "./validation"

// Keep unknown-account checks comparable to a real password check.
const DUMMY_PASSWORD_HASH = "$2b$12$R9h/cIPz0gi.URNNX3kh2OPST9/PgBkqquzi.Ss7KIUgO2t0jWMUW"

export async function authenticateCredentials(
  credentials: { email?: string; password?: string } | undefined,
  headers: Headers,
) {
  const email = normalizeEmail(credentials?.email)
  if (!await allowAuthAttempt("login", headers, email)) {
    throw new Error(RATE_LIMIT_MESSAGE)
  }
  if (!emailSchema.safeParse(email).success || typeof credentials?.password !== "string" || !credentials.password) {
    throw new Error("Invalid email or password")
  }

  const user = await findUserByEmail(email)
  const valid = await bcrypt.compare(credentials.password, user?.passwordHash ?? DUMMY_PASSWORD_HASH)
  if (!user || !user.passwordHash || user.disabledAt || !valid) {
    throw new Error("Invalid email or password")
  }
  return { id: user.id, email: user.email, name: user.name, username: user.username, image: user.image }
}
