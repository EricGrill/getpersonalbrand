import { safeHref } from "@/lib/safe-url"

interface LinkPlatform {
  icon: string
  label: string
}

const SOCIAL_PLATFORMS = [
  { icon: "twitter", label: "X", domains: ["x.com", "twitter.com"] },
  { icon: "linkedin", label: "LinkedIn", domains: ["linkedin.com"] },
  { icon: "tiktok", label: "TikTok", domains: ["tiktok.com"] },
  { icon: "instagram", label: "Instagram", domains: ["instagram.com"] },
  { icon: "youtube", label: "YouTube", domains: ["youtube.com", "youtu.be"] },
  { icon: "threads", label: "Threads", domains: ["threads.net"] },
  { icon: "bluesky", label: "Bluesky", domains: ["bsky.app"] },
  { icon: "github", label: "GitHub", domains: ["github.com"] },
  { icon: "spotify", label: "Spotify", domains: ["spotify.com"] },
  { icon: "substack", label: "Substack", domains: ["substack.com"] },
  { icon: "facebook", label: "Facebook", domains: ["facebook.com"] },
]

export const LINK_ICON_OPTIONS = [
  ...SOCIAL_PLATFORMS.map(({ icon, label }) => ({ value: icon, label })),
  { value: "website", label: "Website" },
  { value: "email", label: "Email" },
  { value: "default", label: "Link" },
]

const DEFAULT_LABELS = new Set(["New Link", "Twitter", ...LINK_ICON_OPTIONS.map((option) => option.label)])

export function detectLinkPlatform(input: string): LinkPlatform | null {
  const href = safeHref(input)
  if (!href) return null
  const url = new URL(href)
  if (url.protocol === "mailto:") return { icon: "email", label: "Email" }
  const platform = SOCIAL_PLATFORMS.find(({ domains }) =>
    domains.some((domain) => url.hostname === domain || url.hostname.endsWith(`.${domain}`)),
  )
  return platform ? { icon: platform.icon, label: platform.label } : { icon: "website", label: "Website" }
}

export function applyLinkUrl<T extends { label: string; url: string; icon: string }>(
  link: T,
  value: string,
  preserveIcon = false,
): T {
  const platform = detectLinkPlatform(value)
  if (!platform) return { ...link, url: value }
  return {
    ...link,
    url: value,
    label: DEFAULT_LABELS.has(link.label) || !link.label.trim() ? platform.label : link.label,
    icon: preserveIcon ? link.icon : platform.icon,
  }
}

export function linkUrlError(input: string): string | null {
  if (!input.trim() || safeHref(input)) return null
  return "Enter a valid website or email address."
}
