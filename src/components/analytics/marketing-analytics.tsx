"use client"

import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"
import { isMarketingPath, type MarketingEventType, type MarketingPath } from "@/lib/analytics/marketing-contract"

export function trackMarketingEvent(eventType: MarketingEventType, path: MarketingPath, referrer?: string | null) {
  return fetch("/api/analytics/marketing", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ eventType, path, referrer: referrer ?? null }),
    keepalive: true,
  }).catch(() => undefined)
}

export function MarketingAnalytics() {
  const pathname = usePathname()
  const externalReferrer = useRef<string | null | undefined>(undefined)

  useEffect(() => {
    if (!isMarketingPath(pathname)) return
    if (externalReferrer.current === undefined) externalReferrer.current = document.referrer || null
    const referrer = externalReferrer.current
    externalReferrer.current = null
    void trackMarketingEvent("page_view", pathname, referrer)
  }, [pathname])

  useEffect(() => {
    if (!isMarketingPath(pathname)) return
    const handleClick = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      if (!(event.target instanceof Element)) return
      const anchor = event.target.closest<HTMLAnchorElement>("a[href]")
      if (!anchor) return
      const url = new URL(anchor.href, window.location.href)
      if (url.origin === window.location.origin && url.pathname === "/register") {
        void trackMarketingEvent("builder_start", pathname)
      }
    }
    document.addEventListener("click", handleClick)
    return () => document.removeEventListener("click", handleClick)
  }, [pathname])

  return null
}
