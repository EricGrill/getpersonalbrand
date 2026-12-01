"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

const buttonClass = "rounded-md border px-2 py-1 text-xs font-medium disabled:opacity-50"

function useAdminAction() {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  async function run(url: string, body?: unknown) {
    setBusy(true)
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: body === undefined ? undefined : JSON.stringify(body),
      })
      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as { error?: string } | null
        window.alert(data?.error ?? "The action failed.")
        return
      }
      router.refresh()
    } catch {
      window.alert("The action failed.")
    } finally {
      setBusy(false)
    }
  }
  return { busy, run }
}

const path = (...parts: string[]) => `/api/admin/${parts.map(encodeURIComponent).join("/")}`

export function SuspendToggle({ siteId, suspended }: { siteId: string; suspended: boolean }) {
  const { busy, run } = useAdminAction()
  if (suspended) {
    return (
      <button
        type="button"
        disabled={busy}
        className={`${buttonClass} border-gray-300 text-gray-800`}
        onClick={() => run(path("sites", siteId, "unsuspend"))}
      >
        Lift suspension
      </button>
    )
  }
  return (
    <button
      type="button"
      disabled={busy}
      className={`${buttonClass} border-red-300 text-red-700`}
      onClick={() => {
        const reason = window.prompt("Reason for suspending this site:")?.trim()
        if (reason) void run(path("sites", siteId, "suspend"), { reason })
      }}
    >
      Suspend site
    </button>
  )
}

export function DisableUserButton({ userId, username }: { userId: string; username: string }) {
  const { busy, run } = useAdminAction()
  return (
    <button
      type="button"
      disabled={busy}
      className={`${buttonClass} border-red-300 text-red-700`}
      onClick={() => {
        if (window.confirm(`Disable the account ${username}? They will not be able to sign in.`)) {
          void run(path("users", userId, "disable"))
        }
      }}
    >
      Disable user
    </button>
  )
}

export function ResolveReportButton({ reportId }: { reportId: string }) {
  const { busy, run } = useAdminAction()
  return (
    <button
      type="button"
      disabled={busy}
      className={`${buttonClass} border-gray-300 text-gray-800`}
      onClick={() => {
        const note = window.prompt("Resolution note:")?.trim()
        if (note) void run(path("reports", reportId, "resolve"), { note })
      }}
    >
      Resolve
    </button>
  )
}
