const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const DOMAIN = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?::\d{1,5})?(?:[/?#][^\s]*)?$/i
const SCHEME = /^[a-z][a-z\d+.-]*:/i

export function safeHref(input: string | null | undefined): string | null {
  if (!input || /[\u0000-\u001f\u007f]/.test(input)) return null
  const value = input.trim()
  let candidate = value
  if (!SCHEME.test(value) && EMAIL.test(value)) {
    candidate = `mailto:${value}`
  } else if (DOMAIN.test(value)) {
    candidate = `https://${value}`
  }
  try {
    const url = new URL(candidate)
    if (!["http:", "https:", "mailto:"].includes(url.protocol)) return null
    if (url.protocol === "mailto:" && !url.pathname) return null
    return url.href
  } catch {
    return null
  }
}
