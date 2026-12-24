const KEY = "google-signup"

// Google returns to a new page, so the username chosen on the signup form is
// kept for this tab until onboarding reads it.
export function rememberGoogleSignup(username: string) {
  try { sessionStorage.setItem(KEY, username) } catch { /* storage blocked */ }
}

/** The username chosen before Google sign-in ("" if none), or null without a Google sign-in. */
export function pendingGoogleSignup(): string | null {
  try { return typeof window === "undefined" ? null : sessionStorage.getItem(KEY) } catch { return null }
}

export function clearGoogleSignup() {
  try { sessionStorage.removeItem(KEY) } catch { /* storage blocked */ }
}
