import { visitorCountry } from "@/lib/analytics/visitor-country"

// EU, UK and separately coded EU territories. Unknown locations also require opt-in.
const optIn = new Set([
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU",
  "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE",
  "GB", "UK", "AX", "GF", "GP", "MF", "MQ", "RE", "YT", "XX", "ZZ",
])

export function GET(request: Request) {
  const country = visitorCountry(request.headers)
  const required = !country || !/^[A-Z]{2}$/.test(country) || optIn.has(country)
  return Response.json({ required }, { headers: { "Cache-Control": "private, no-store" } })
}
