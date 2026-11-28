import type { CSSProperties } from "react"
import { safeHref } from "@/lib/safe-url"

export const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"

export function safeOutboundHref(input: string | null | undefined): string | null {
  return safeHref(input)
}

export function safeImageSrc(input: string | null | undefined): string | null {
  const href = safeHref(input)
  if (!href || !/^https?:/i.test(href)) return null
  return href
}

export function safeMailHref(email: string | null | undefined): string | null {
  if (!email?.trim()) return null
  const address = email.trim().replace(/^mailto:/i, "")
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) return null
  return safeHref(`mailto:${address}`)
}

export function externalLinkProps(href: string): { target?: "_blank"; rel?: string } {
  if (/^https?:/i.test(href)) return { target: "_blank", rel: "noopener noreferrer" }
  return {}
}

export function inkStyle(primaryColor = "#2563eb"): CSSProperties {
  return {
    color: "var(--gpb-fg, #0f172a)",
    outlineColor: `var(--gpb-primary, ${primaryColor})`,
  }
}

export function buttonStyle(primaryColor = "#2563eb"): CSSProperties {
  return {
    background: `var(--gpb-button-bg, ${primaryColor})`,
    color: "var(--gpb-button-fg, #ffffff)",
    borderColor: `var(--gpb-primary, ${primaryColor})`,
    outlineColor: `var(--gpb-primary, ${primaryColor})`,
    borderRadius: "var(--gpb-radius, 999px)",
  }
}
