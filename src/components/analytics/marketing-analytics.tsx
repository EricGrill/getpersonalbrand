"use client"

import { useEffect, useRef } from "react"
import { usePathname, useSelectedLayoutSegment } from "next/navigation"
import { isMarketingPath, type MarketingEventType, type MarketingPath, type ResumeLinkEventType } from "@/lib/analytics/marketing-contract"

function trackEvent(eventType: MarketingEventType | ResumeLinkEventType, path: MarketingPath | "/dashboard", referrer?: string | null) {
  return fetch("/api/analytics/marketing", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ eventType, path, referrer: referrer ?? null }),
    keepalive: true,
  }).catch(() => undefined)
}

export function trackMarketingEvent(eventType: MarketingEventType, path: MarketingPath, referrer?: string | null) {
  return trackEvent(eventType, path, referrer)
}

export function trackResumeLinkEvent(eventType: ResumeLinkEventType) {
  return trackEvent(eventType, "/dashboard")
}

export function MarketingAnalytics() {
  const pathname = usePathname()
  // Customer sites also show "/" in the browser; only the rendered route (/s or /d) tells them apart.
  const segment = useSelectedLayoutSegment()
  const tracked = segment !== "s" && segment !== "d" && isMarketingPath(pathname) ? pathname : null
  const externalReferrer = useRef<string | null | undefined>(undefined)

  useEffect(() => {
    if (!tracked) return
    if (externalReferrer.current === undefined) externalReferrer.current = document.referrer || null
    const referrer = externalReferrer.current
    externalReferrer.current = null
    void trackMarketingEvent("page_view", tracked, referrer)
  }, [tracked])

  useEffect(() => {
    if (!tracked) return
    const handleClick = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      if (!(event.target instanceof Element)) return
      const anchor = event.target.closest<HTMLAnchorElement>("a[href]")
      if (!anchor) return
      const url = new URL(anchor.href, window.location.href)
      if (url.origin === window.location.origin && url.pathname === "/register") {
        void trackMarketingEvent("builder_start", tracked)
      }
    }
    document.addEventListener("click", handleClick)
    return () => document.removeEventListener("click", handleClick)
  }, [tracked])

  return null
}
