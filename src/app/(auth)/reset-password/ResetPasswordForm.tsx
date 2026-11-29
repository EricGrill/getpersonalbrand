"use client"

import { useState } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"

export function ResetPasswordForm() {
  const token = useSearchParams().get("token")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [message, setMessage] = useState("")

  if (!token || !/^[a-f0-9]{64}$/.test(token)) {
    return <p role="alert">This reset link is invalid. <Link href="/forgot-password" className="text-blue-600">Request a new link</Link>.</p>
  }
  if (message) return <p role="status" className="text-green-700">{message}</p>

  return (
    <form className="space-y-4" onSubmit={async (event) => {
      event.preventDefault()
      setLoading(true)
      setError("")
      try {
        const response = await fetch("/api/auth/reset-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token, password }),
        })
        const data = await response.json()
        if (!response.ok) setError(data.error || "Unable to reset your password.")
        else { setPassword(""); setMessage(data.message) }
      } catch {
        setError("Unable to reset your password. Please try again.")
      } finally {
        setLoading(false)
      }
    }}>
      <div>
        <label htmlFor="password" className="block text-sm font-medium text-gray-700">New password</label>
        <input id="password" name="password" type="password" autoComplete="new-password" required minLength={10}
          value={password} onChange={(event) => setPassword(event.target.value)}
          aria-describedby="password-help"
          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" />
        <p id="password-help" className="mt-1 text-xs text-gray-500">At least 10 characters, at most 72 bytes.</p>
      </div>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button type="submit" disabled={loading}
        className="w-full py-2 px-4 rounded-md text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50">
        {loading ? "Saving..." : "Set new password"}
      </button>
      <p className="text-sm"><Link href="/forgot-password" className="text-blue-600">Request a new reset link</Link></p>
    </form>
  )
}
