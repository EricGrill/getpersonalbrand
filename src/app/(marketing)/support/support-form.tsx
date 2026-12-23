"use client"

import { useState } from "react"

export function SupportForm() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [message, setMessage] = useState("")
  const [website, setWebsite] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault()
        setBusy(true)
        setError(null)
        void fetch("/api/support", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, message, website }),
        }).then(async (response) => {
          const data = await response.json().catch(() => null) as { error?: string } | null
          if (!response.ok) throw new Error(data?.error || "Could not send your message.")
          setSent(true)
        }).catch((err: unknown) => {
          setError(err instanceof Error ? err.message : "Could not send your message.")
        }).finally(() => setBusy(false))
      }}
    >
      <div>
        <label htmlFor="support-name" className="block text-sm font-medium text-[#173f35]">Name</label>
        <input id="support-name" name="name" required value={name} onChange={(event) => setName(event.target.value)} className="mt-1 block w-full rounded-lg border border-[#173f35]/20 px-3 py-2" />
      </div>
      <div>
        <label htmlFor="support-email" className="block text-sm font-medium text-[#173f35]">Email</label>
        <input id="support-email" name="email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1 block w-full rounded-lg border border-[#173f35]/20 px-3 py-2" />
      </div>
      <div className="hidden" aria-hidden="true">
        <label htmlFor="support-website">Website</label>
        <input id="support-website" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(event) => setWebsite(event.target.value)} />
      </div>
      <div>
        <label htmlFor="support-message" className="block text-sm font-medium text-[#173f35]">Message</label>
        <textarea id="support-message" name="message" required rows={6} value={message} onChange={(event) => setMessage(event.target.value)} className="mt-1 block w-full rounded-lg border border-[#173f35]/20 px-3 py-2" />
      </div>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      {sent && <p role="status" className="text-sm text-green-800">Thanks. We received your message.</p>}
      <button type="submit" disabled={busy} className="rounded-lg bg-[#173f35] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
        {busy ? "Sending..." : "Send message"}
      </button>
    </form>
  )
}
