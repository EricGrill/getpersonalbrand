"use client"

import { useState } from "react"

export function EmailLinkForm({ verification = false }: { verification?: boolean }) {
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")

  return (
    <form className="space-y-4" onSubmit={async (event) => {
      event.preventDefault()
      setLoading(true)
      setError("")
      setMessage("")
      try {
        const response = await fetch(`/api/auth/${verification ? "resend-verification" : "forgot-password"}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        })
        const data = await response.json()
        if (!response.ok) setError(data.error || "Unable to send a link. Please try again.")
        else setMessage(data.message)
      } catch {
        setError("Unable to send a link. Please try again.")
      } finally {
        setLoading(false)
      }
    }}>
      <p className="text-sm text-gray-600">
        {verification ? "Enter your email to request a new verification link." : "Enter your email to request a password reset link."}
      </p>
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email address</label>
        <input id="email" name="email" type="email" autoComplete="email" required maxLength={254}
          value={email} onChange={(event) => setEmail(event.target.value)}
          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" />
      </div>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      {message && <p role="status" className="text-sm text-green-700">{message}</p>}
      <button disabled={loading} type="submit"
        className="w-full py-2 px-4 rounded-md text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50">
        {loading ? "Sending..." : verification ? "Resend verification email" : "Send reset link"}
      </button>
    </form>
  )
}
