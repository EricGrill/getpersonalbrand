"use client"

import { usePathname, useSelectedLayoutSegment } from "next/navigation"
import { useEffect, useEffectEvent, useRef, useState } from "react"
import { isMarketingPath } from "@/lib/analytics/marketing-contract"

const choiceKey = "gpb.google-analytics.v1"
const appPages = new Set(["/login", "/onboarding", "/dashboard", "/editor", "/analytics", "/messages", "/settings"])
type Choice = "accepted" | "declined"
type Consent = Choice | "checking" | "required" | "optional"

async function resolveConsent(signal: AbortSignal): Promise<Consent> {
  try {
    const choice = localStorage.getItem(choiceKey)
    if (choice === "accepted" || choice === "declined") return choice
    const response = await fetch("/api/analytics/consent", {
      signal, cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer",
    })
    if (response.ok && (await response.json()).required === false) return "optional"
  } catch {
    // Blocked storage, a failed lookup or a timeout all require explicit consent.
  }
  return "required"
}

type TagWindow = Window & { dataLayer?: unknown[] }

function pageView(frame: TagWindow, id: string, path: string) {
  const gtag: (...args: unknown[]) => void = function () {
    // gtag.js reads arguments objects, not arrays.
    // eslint-disable-next-line prefer-rest-params
    frame.dataLayer!.push(arguments)
  }
  const page = {
    page_location: `https://getpersonalbrand.com${path}`,
    page_title: "GetPersonalBrand",
    page_referrer: "",
  }
  const options = {
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    cookie_domain: "none",
  }
  const start = !frame.dataLayer
  frame.dataLayer ??= []
  gtag("set", { ...page, ...options })
  if (start) {
    gtag("js", new Date())
    gtag("config", id, options)
  }
  gtag("event", "page_view", { ...page, send_to: id })
  if (start) {
    const script = frame.document.createElement("script")
    script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`
    script.referrerPolicy = "no-referrer"
    frame.document.head.append(script)
  }
}

function disableGoogle(frame: Window | null, id: string) {
  if (frame) Object.assign(frame, { [`ga-disable-${id}`]: true })
  for (const name of ["_ga", `_ga_${id.slice(2)}`]) {
    document.cookie = `${name}=; Max-Age=0; Path=/`
  }
}

export function GoogleAnalytics({ measurementId }: { measurementId?: string }) {
  const path = usePathname()
  const segment = useSelectedLayoutSegment()
  const id = measurementId?.trim()
  if (!id || !/^G-[A-Z0-9]{10}$/.test(id) || /^G-X+$/.test(id)) return null
  // A tenant can also render at "/". Never start a lookup or show UI on a published site.
  if (segment === "s" || segment === "d" || (!isMarketingPath(path) && !appPages.has(path))) return null
  return <AnalyticsConsent id={id} path={path} />
}

function AnalyticsConsent({ id, path }: { id: string; path: string }) {
  const [consent, setConsent] = useState<Consent>("checking")
  const [editing, setEditing] = useState(false)
  const [frame, setFrame] = useState<Window | null>(null)
  const lastPage = useRef<string | null>(null)
  const allowed = consent === "accepted" || consent === "optional"

  function applyChoice(choice: Choice) {
    if (choice === "declined") {
      disableGoogle(frame, id)
      setFrame(null)
      lastPage.current = null
    }
    setEditing(false)
    setConsent(choice)
  }

  function choose(choice: Choice) {
    try {
      localStorage.setItem(choiceKey, choice)
    } catch {
      // The choice still applies to this visit.
    }
    applyChoice(choice)
  }

  const applyRemoteChoice = useEffectEvent(applyChoice)
  useEffect(() => {
    if (window.location.hostname !== "getpersonalbrand.com") return
    const controller = new AbortController()
    let pending = true
    const timer = setTimeout(() => controller.abort(), 5000)
    void resolveConsent(controller.signal).then((result) => {
      clearTimeout(timer)
      if (pending) setConsent(result)
    })
    function syncChoice(event: StorageEvent) {
      if (event.key !== choiceKey || (event.newValue !== "accepted" && event.newValue !== "declined")) return
      pending = false
      applyRemoteChoice(event.newValue)
    }
    window.addEventListener("storage", syncChoice)
    return () => {
      pending = false
      clearTimeout(timer)
      controller.abort()
      window.removeEventListener("storage", syncChoice)
    }
  }, [])

  useEffect(() => {
    if (!allowed || !frame || lastPage.current === path) return
    pageView(frame, id, path)
    lastPage.current = path
  }, [allowed, frame, id, path])

  return (
    <>
      {allowed && (
        // A zero-sized document registers an automatic 100% scroll in GA.
        <iframe
          aria-hidden="true"
          tabIndex={-1}
          className="invisible fixed top-0 left-0 size-px border-0"
          title="Google Analytics"
          referrerPolicy="no-referrer"
          src="/api/analytics/frame"
          onLoad={(event) => setFrame(event.currentTarget.contentWindow)}
        />
      )}
      {consent === "required" || editing ? (
        <section aria-label="Analytics cookies" className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-lg rounded-2xl border border-[#173f35]/20 bg-white p-5 text-sm leading-6 text-[#173f35] shadow-xl">
          <p>
            May we use Google Analytics cookies to count visits to our pages? You can use the whole site either way
            and change your choice in our <a href="/privacy" className="font-semibold underline">Privacy Policy</a>.
          </p>
          <div className="mt-4 flex gap-3">
            {(["accepted", "declined"] as const).map((choice) => (
              <button key={choice} type="button" onClick={() => choose(choice)} className="flex-1 rounded-full bg-[#173f35] px-4 py-2 font-semibold text-white">
                {choice === "accepted" ? "Accept" : "Decline"}
              </button>
            ))}
          </div>
        </section>
      ) : path === "/privacy" && consent !== "checking" && (
        <button type="button" onClick={() => setEditing(true)} className="fixed bottom-4 right-4 z-50 rounded-full bg-[#173f35] px-5 py-3 text-sm font-semibold text-white shadow-lg">
          Analytics settings
        </button>
      )}
    </>
  )
}
