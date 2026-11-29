export function loginDestination(value: string | null): string {
  if (!value?.startsWith("/")) return "/dashboard"
  try {
    const base = "https://getpersonalbrand.invalid"
    const url = new URL(value, base)
    if (url.origin !== base || url.pathname.startsWith("//")) return "/dashboard"
    return `${url.pathname}${url.search}${url.hash}`
  } catch {
    return "/dashboard"
  }
}
