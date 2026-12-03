import assert from "node:assert/strict"
import { test } from "vitest"
import { validateTarget, verifyRelease } from "../scripts/verify-release.mjs"
import { parseReceipt, releaseArgs } from "../scripts/report-release.mjs"

const sha = "a".repeat(40)
const origin = "https://getpersonalbrand.com"

function fakeFetch(map) {
  return async (url) => {
    const r = map[url]
    if (!r) throw new Error(`unexpected ${url}`)
    return {
      status: r.status,
      headers: new Headers(r.headers ?? {}),
      text: async () => r.body ?? "",
      json: async () => JSON.parse(r.body),
    }
  }
}

const good = {
  [`${origin}/`]: { status: 200, body: "<title>GetPersonalBrand</title>" },
  [`${origin}/release.json`]: { status: 200, body: JSON.stringify({ sha }) },
  "https://www.getpersonalbrand.com/": { status: 308, headers: { location: `${origin}/` } },
}

test("validateTarget accepts only the production origin and a full SHA", () => {
  assert.equal(validateTarget(`${origin}/`, sha), origin)
  assert.throws(() => validateTarget("http://getpersonalbrand.com/", sha))
  assert.throws(() => validateTarget("https://evil.example/", sha))
  assert.throws(() => validateTarget(`${origin}/x`, sha))
  assert.throws(() => validateTarget(origin, "abc123"))
})

test("verifyRelease passes when page, SHA and www redirect all match", async () => {
  const result = await verifyRelease(origin, sha, fakeFetch(good))
  assert.equal(result.sha, sha)
})

test("verifyRelease fails on a different serving SHA", async () => {
  const bad = { ...good, [`${origin}/release.json`]: { status: 200, body: JSON.stringify({ sha: "b".repeat(40) }) } }
  await assert.rejects(verifyRelease(origin, sha, fakeFetch(bad)), /Serving/)
})

test("verifyRelease fails when www does not redirect to the apex", async () => {
  const bad = { ...good, "https://www.getpersonalbrand.com/": { status: 200, body: "" } }
  await assert.rejects(verifyRelease(origin, sha, fakeFetch(bad)), /www/)
})

test("releaseArgs requires canonical GitLab URLs and a Vercel deployment", () => {
  const ok = {
    sha,
    origin,
    deployment: "https://getpersonalbrand-abc123.vercel.app",
    project: "https://gitlab.lab.ericgrill.com/eric/getpersonalbrand",
    pipeline: "https://gitlab.lab.ericgrill.com/eric/getpersonalbrand/-/pipelines/42",
  }
  assert.ok(releaseArgs(ok).includes(sha))
  assert.throws(() => releaseArgs({ ...ok, project: "https://github.com/EricGrill/getpersonalbrand" }))
  assert.throws(() => releaseArgs({ ...ok, deployment: "https://example.com" }))
})

test("parseReceipt requires a Linear receipt for the same SHA", () => {
  const out = JSON.stringify({ release: { id: "r1", version: sha, url: "https://linear.app/x/release/1" } })
  assert.equal(parseReceipt(out, sha).id, "r1")
  assert.throws(() => parseReceipt(JSON.stringify({ release: { id: "r1", version: "b".repeat(40), url: "https://linear.app/x" } }), sha))
})
