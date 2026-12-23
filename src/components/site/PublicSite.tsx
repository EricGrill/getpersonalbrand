"use client"

import { useEffect, useRef } from "react"
import { SiteRenderer } from "@/components/site/SiteRenderer"
import { isDemoSite } from "@/lib/demo-sites"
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
      {isDemoSite(site.id) && (
        <aside className="border-b border-[#173f35]/15 bg-[#d8ff8d] px-4 py-4 text-center text-sm text-[#173f35]">
          <p className="font-bold">Example site made with GetPersonalBrand</p>
          <p className="mt-1">Fictional persona and sample work, not a real customer. <a href={appUrl("/templates")} className="font-bold underline">Explore all templates</a></p>
        </aside>
      )}
      <SiteRenderer
        blocks={site.content}
        theme={site.theme}
        siteId={site.id}
        onLinkClick={(linkId) => sendLinkClick(site.id, linkId)}
      />
      <footer className="border-t border-gray-100 px-4 py-6 text-center text-xs text-gray-500">
        <div className="mx-auto flex max-w-4xl flex-col items-center justify-center gap-3 sm:flex-row sm:gap-6">
          <a
            href={appUrl()}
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

export function PublicSiteNotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f8f2] px-6 py-16 text-[#173f35]">
      <div className="w-full max-w-lg rounded-3xl border border-[#173f35]/10 bg-white p-10 text-center shadow-sm">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#6b8f3d]">404</p>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight">This site is not available</h1>
        <p className="mt-4 leading-7 text-[#62766d]">
          It may have been moved, set to private, or suspended. Check the address or visit GetPersonalBrand to create your own site.
        </p>
        <a
          href={appUrl()}
          className="mt-8 inline-flex rounded-full bg-[#173f35] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#24594b]"
        >
          Visit GetPersonalBrand
        </a>
      </div>
    </main>
  )
}
