"use client"

import { useState } from "react"
import { REASON_LABELS, REPORT_REASONS, type ReportReason } from "./reasons"

type State = "idle" | "sending" | "sent"

export function ReportForm({ initialSite }: { initialSite: string }) {
  const [site, setSite] = useState(initialSite)
  const [reason, setReason] = useState<ReportReason | "">("")
  const [details, setDetails] = useState("")
  const [reporterEmail, setReporterEmail] = useState("")
  const [website, setWebsite] = useState("")
  const [state, setState] = useState<State>("idle")
  const [error, setError] = useState<string | null>(null)

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (!reason) {
      setError("Please choose a reason.")
      return
    }
    setState("sending")
    setError(null)
    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ site, reason, details, reporterEmail, website }),
      })
      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as { error?: string } | null
        throw new Error(body?.error ?? "Could not send your report. Please try again.")
      }
      setState("sent")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send your report. Please try again.")
      setState("idle")
    }
  }

  if (state === "sent") {
    return (
      <div role="status" className="bg-white rounded-lg border border-green-200 p-6 text-gray-800">
        Thank you. Your report was sent and we will review it.
      </div>
    )
  }

  return (
    <form onSubmit={submit} className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
      <div>
        <label htmlFor="report-site" className="block text-sm font-medium text-gray-700">Username of the page</label>
        <input
          id="report-site"
          required
          maxLength={64}
          value={site}
          onChange={(e) => setSite(e.target.value)}
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900"
        />
      </div>
      <fieldset>
        <legend className="block text-sm font-medium text-gray-700">Reason</legend>
        <div className="mt-2 space-y-2">
          {REPORT_REASONS.map((value) => (
            <label key={value} className="flex items-center gap-2 text-sm text-gray-800">
              <input
                type="radio"
                name="reason"
                value={value}
                checked={reason === value}
                onChange={() => setReason(value)}
              />
              {REASON_LABELS[value]}
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor="report-details" className="block text-sm font-medium text-gray-700">Details (optional)</label>
        <textarea
          id="report-details"
          rows={5}
          maxLength={5000}
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900"
        />
        <p className="mt-1 text-xs text-gray-500">Do not include passwords or other sensitive information.</p>
      </div>
      <div>
        <label htmlFor="report-email" className="block text-sm font-medium text-gray-700">Your email (optional)</label>
        <input
          id="report-email"
          type="email"
          maxLength={254}
          value={reporterEmail}
          onChange={(e) => setReporterEmail(e.target.value)}
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900"
        />
      </div>
      <div aria-hidden="true" className="hidden">
        <label htmlFor="report-website">Website</label>
        <input id="report-website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={state === "sending"}
        className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
      >
        {state === "sending" ? "Sending…" : "Send report"}
      </button>
    </form>
  )
}
