"use client"

import { useEffect, useRef, useState } from "react"
import { FileText, X } from "lucide-react"
import { trackResumeLinkEvent } from "@/components/analytics/marketing-analytics"

export function ResumeLinkFakeDoor() {
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    void trackResumeLinkEvent("resume_link_impression")
  }, [])

  useEffect(() => {
    if (!open) return

    const trigger = triggerRef.current
    const dialog = dialogRef.current
    if (!dialog) return

    closeRef.current?.focus()
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false)
        return
      }
      if (event.key !== "Tab") return

      const focusable = Array.from(dialog.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ))
      const first = focusable[0]
      const last = focusable.at(-1)
      if (!first || !last) return

      const focusIsInside = document.activeElement instanceof Node && dialog.contains(document.activeElement)
      if (event.shiftKey && (document.activeElement === first || !focusIsInside)) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (document.activeElement === last || !focusIsInside)) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("keydown", handleKeyDown)
      trigger?.focus()
    }
  }, [open])

  const openExplainer = () => {
    void trackResumeLinkEvent("resume_link_click")
    setOpen(true)
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={openExplainer}
        className="flex items-center gap-4 p-4 bg-white rounded-lg border border-gray-200 hover:border-blue-300 hover:shadow-sm transition-all text-left"
      >
        <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center">
          <FileText className="w-6 h-6 text-amber-700" />
        </div>
        <div>
          <div className="font-medium text-gray-900">Get a link for your résumé</div>
          <div className="text-sm text-gray-500">See which shares bring visitors</div>
        </div>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4">
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="resume-link-title"
            aria-describedby="resume-link-description"
            className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-4">
              <h2 id="resume-link-title" className="text-lg font-semibold text-gray-900">
                See where your visitors come from
              </h2>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close explainer"
                className="rounded-md p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p id="resume-link-description" className="mt-4 text-sm leading-6 text-gray-600">
              We are exploring tagged links for your résumé, LinkedIn, email signature, and QR codes. You would be able to copy a link for each place and see which ones bring visitors.
            </p>
            <p className="mt-3 text-sm leading-6 text-gray-600">
              Your interest helps us decide what to build next. No tagged link has been created yet.
            </p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="mt-6 w-full rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  )
}
