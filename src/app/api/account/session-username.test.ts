import { describe, expect, it } from "vitest"
import { authOptions } from "@/lib/auth"

describe("session username", () => {
  it("copies the JWT username into the session the nav reads", async () => {
    const session = await authOptions.callbacks!.session!({
      session: {
        user: { name: "Ada", email: "ada@example.com" },
        expires: "2099-01-01T00:00:00.000Z",
      },
      token: { sub: "user-1", id: "user-1", username: "grace", name: "Ada" },
    } as never) as { user: { username: string; name?: string | null } }
    expect(session.user.username).toBe("grace")
    expect(session.user.name).toBe("Ada")
  })
})
