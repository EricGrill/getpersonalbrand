"use client"

import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import { MESSAGES_CHANGED_EVENT } from "./events"

/** Unread count for the single Messages nav entry. Renders nothing at zero. */
export function UnreadMessagesBadge() {
  const pathname = usePathname()
  const [unread, setUnread] = useState(0)

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const response = await fetch("/api/messages/unread-count", { cache: "no-store" })
        if (!response.ok) return
        const data = (await response.json()) as { unread?: unknown }
        if (!cancelled && typeof data.unread === "number") setUnread(data.unread)
      } catch {
        // Badge is best-effort; the inbox page is authoritative.
      }
    }
    load()
    window.addEventListener(MESSAGES_CHANGED_EVENT, load)
    return () => {
      cancelled = true
      window.removeEventListener(MESSAGES_CHANGED_EVENT, load)
    }
  }, [pathname])

  if (unread <= 0) return null
  return (
    <span
      aria-label={`${unread} unread`}
      className="ml-1 inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-blue-600 text-white text-xs font-semibold"
    >
      {unread > 99 ? "99+" : unread}
    </span>
  )
}
