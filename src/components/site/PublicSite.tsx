"use client"

import { useEffect, useRef } from "react"
import { SiteRenderer } from "@/components/site/SiteRenderer"
import { appUrl } from "@/lib/site-url"
import type { PublicSiteData } from "@/lib/public-site"

const TRACKING_ENDPOINT = "/api/analytics/track"

function trackingPayload(siteId: string, eventType: "page_view" | "link_click", linkId?: string) {
  return {
    siteId,
    eventType,
    ...(linkId ? { linkId } : {}),
    referrer: document.referrer || null,
  }
}

function sendPageView(siteId: string): void {
  void fetch(TRACKING_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(trackingPayload(siteId, "page_view")),
    keepalive: true,
  }).catch(() => undefined)
}

function sendLinkClick(siteId: string, linkId: string): void {
  const body = JSON.stringify(trackingPayload(siteId, "link_click", linkId))

  if (typeof navigator.sendBeacon === "function") {
    const accepted = navigator.sendBeacon(
      TRACKING_ENDPOINT,
      new Blob([body], { type: "application/json" }),
    )
    if (accepted) return
  }

  void fetch(TRACKING_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: true,
  }).catch(() => undefined)
}

export function PublicSite({ site }: { site: PublicSiteData }) {
  const trackedSite = useRef<string | null>(null)

  useEffect(() => {
    if (trackedSite.current === site.id) return
    trackedSite.current = site.id
    sendPageView(site.id)
  }, [site.id])

  return (
    <div className="min-h-screen bg-white">
      <SiteRenderer
        blocks={site.content}
        theme={site.theme}
        siteId={site.id}
        onLinkClick={(linkId) => sendLinkClick(site.id, linkId)}
      />
      <footer className="border-t border-gray-100 px-4 py-6 text-center text-xs text-gray-500">
        <div className="mx-auto flex max-w-4xl flex-col items-center justify-center gap-3 sm:flex-row sm:gap-6">
          <a
            href={appUrl("/?utm_source=user_site")}
            className="font-medium text-gray-600 transition hover:text-gray-900"
          >
            Made with GetPersonalBrand
          </a>
          <a
            href={appUrl(`/report?site=${encodeURIComponent(site.username)}`)}
            className="transition hover:text-gray-900"
          >
            Report this page
          </a>
        </div>
      </footer>
    </div>
  )
}
