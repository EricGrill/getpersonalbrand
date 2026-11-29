"use client"

import { useState } from "react"
import { useSearchParams } from "next/navigation"
import { EmailLinkForm } from "../_components/EmailLinkForm"

export function VerifyEmailForm() {
  const token = useSearchParams().get("token")
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")

  if (!token) return <EmailLinkForm verification />
  if (message) return <p role="status" className="text-green-700">{message}</p>

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600">Confirm your email address to finish verification.</p>
      <button type="button" disabled={loading} className="w-full py-2 px-4 rounded-md text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
        onClick={async () => {
          setLoading(true)
          setError("")
          try {
            const response = await fetch("/api/auth/verify-email", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ token }),
            })
            const data = await response.json()
            if (!response.ok) setError(data.error || "Unable to verify email.")
            else setMessage(data.message)
          } catch {
            setError("Unable to verify email. Please try again.")
          } finally {
            setLoading(false)
          }
        }}>
        {loading ? "Verifying..." : "Verify email"}
      </button>
      {error && <><p role="alert" className="text-sm text-red-700">{error}</p><EmailLinkForm verification /></>}
    </div>
  )
}
