import examples from "./demo-sites.json"

// Only these app-owned site IDs receive the example label. A customer's chosen
// name or template must never turn their site into a purported official demo.
export const DEMO_SITES = examples

export function isDemoSite(siteId: string): boolean {
  return DEMO_SITES.some((example) => example.siteId === siteId)
}
