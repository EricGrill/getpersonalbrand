"use client"

import { useEffect, useState } from "react"
import { getProviders, signIn } from "next-auth/react"

export function GoogleSignIn() {
  const [enabled, setEnabled] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    let active = true
    getProviders().then((providers) => {
      if (active) setEnabled(Boolean(providers?.google))
    }).catch(() => {})
    return () => { active = false }
  }, [])

  if (!enabled) return null
  return (
    <div className="space-y-2">
      <button
        type="button"
        disabled={loading}
        className="w-full py-2 px-4 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
        onClick={async () => {
          setError("")
          setLoading(true)
          try {
            await signIn("google", { callbackUrl: "/dashboard" })
          } catch {
            setError("Google sign-in is unavailable. Please try again.")
          } finally {
            setLoading(false)
          }
        }}
      >
        {loading ? "Connecting..." : "Continue with Google"}
      </button>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    </div>
  )
}
