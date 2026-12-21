// Verifies the public production origin over HTTPS: the home page is GetPersonalBrand,
// /release.json reports the expected commit, and www redirects to the apex.
import { writeFileSync } from "node:fs"
import { pathToFileURL } from "node:url"

export function validateTarget(target, sha) {
  const url = new URL(target)
  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    url.pathname !== "/" ||
    url.hostname !== "getpersonalbrand.com"
  ) {
    throw new Error("Expected https://getpersonalbrand.com")
  }
  if (!/^[0-9a-f]{40}$/.test(sha)) throw new Error("Expected a full commit SHA")
  return url.origin
}

export async function verifyRelease(target, sha, fetcher = fetch) {
  const origin = validateTarget(target, sha)
  const options = { redirect: "manual", signal: AbortSignal.timeout(30000), headers: { "cache-control": "no-cache" } }
  const page = await fetcher(`${origin}/`, options)
  if (page.status !== 200) throw new Error(`Home page returned ${page.status}`)
  if (!(await page.text()).includes("GetPersonalBrand")) throw new Error("Home page is not GetPersonalBrand")

  const release = await fetcher(`${origin}/release.json`, options)
  if (release.status !== 200) throw new Error(`release.json returned ${release.status}`)
  const served = (await release.json()).sha
  if (served !== sha) throw new Error(`Serving ${served}, expected ${sha}`)

  const www = await fetcher(`https://www.${new URL(origin).hostname}/`, options)
  const location = www.headers.get("location") ?? ""
  if (![301, 308].includes(www.status) || !location.startsWith(`${origin}/`)) {
    throw new Error(`www returned ${www.status} -> ${location || "no location"}`)
  }
  return { origin, sha: served, homeStatus: page.status, wwwRedirect: `${www.status} ${location}` }
}

export async function verifyWithRetry(target, sha, { attempts = 12, delayMs = 10000, fetcher = fetch } = {}) {
  let lastError
  for (let i = 0; i < attempts; i++) {
    try {
      return await verifyRelease(target, sha, fetcher)
    } catch (error) {
      lastError = error
      if (i < attempts - 1) await new Promise((r) => setTimeout(r, delayMs))
    }
  }
  throw lastError
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const attempts = Number(process.env.VERIFY_ATTEMPTS) || 12
  const result = await verifyWithRetry(process.argv[2], process.argv[3], { attempts })
  const record = { ...result, verifiedAt: new Date().toISOString() }
  writeFileSync("release-verification.json", `${JSON.stringify(record, null, 2)}\n`)
  console.log(`Verified over HTTPS: ${record.origin} serves ${record.sha}; www ${record.wwwRedirect}`)
}
