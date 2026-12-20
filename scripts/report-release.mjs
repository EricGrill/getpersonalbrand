// Reports a verified production release to the Linear "getpersonalbrand.com production" pipeline
// with the Linear Release CLI. Runs only after scripts/verify-release.mjs passed.
import { execFileSync } from "node:child_process"
import { rmSync, writeFileSync } from "node:fs"
import { pathToFileURL } from "node:url"
import { validateTarget } from "./verify-release.mjs"

const CANONICAL = "https://gitlab.lab.ericgrill.com/eric/getpersonalbrand"

export function releaseArgs({ sha, origin, image, project, pipeline }) {
  validateTarget(origin, sha)
  if (project !== CANONICAL) throw new Error("Expected the canonical GitLab project")
  if (!new RegExp(`^${CANONICAL.replaceAll(".", "\\.")}/-/pipelines/[0-9]+$`).test(pipeline)) {
    throw new Error("Expected a canonical GitLab pipeline URL")
  }
  if (image !== `jocasta.lab.ericgrill.com:5050/eric/getpersonalbrand/app:${sha}`) throw new Error("Expected this commit's GitLab registry image")
  return [
    "sync", "--json", "--release-version", sha,
    "--name", `getpersonalbrand.com ${sha.slice(0, 7)}`,
    "--description", `Production HTTPS page and serving commit verified at ${origin}.`,
    "--link", `Commit=${project}/-/commit/${sha}`,
    "--link", `GitLab pipeline=${pipeline}`,
    "--link", `Image=${project}/container_registry`,
    "--link", `Production=${origin}`,
  ]
}

export function parseReceipt(output, sha) {
  const { release } = JSON.parse(output)
  if (!release?.id || release.version !== sha || typeof release.url !== "string") {
    throw new Error("Linear did not return a receipt for the verified commit")
  }
  const url = new URL(release.url)
  if (url.protocol !== "https:" || url.hostname !== "linear.app") throw new Error("Unexpected receipt URL")
  return { id: release.id, version: release.version, url: release.url }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const receiptPath = "linear-release-receipt.json"
  rmSync(receiptPath, { force: true })
  try {
    if (!process.env.LINEAR_ACCESS_KEY) throw new Error("Missing pipeline access key")
    const sha = process.env.CI_COMMIT_SHA
    const args = releaseArgs({
      sha,
      origin: process.env.PRODUCTION_URL ?? "https://getpersonalbrand.com",
      image: `${process.env.CI_REGISTRY_IMAGE}/app:${sha}`,
      project: process.env.CI_PROJECT_URL,
      pipeline: process.env.CI_PIPELINE_URL,
    })
    const output = execFileSync("linear-release", args, {
      encoding: "utf8",
      timeout: 90000,
      env: { ...process.env, LINEAR_VCS_PROVIDER: "gitlab" },
      stdio: ["ignore", "pipe", "pipe"],
    })
    const receipt = parseReceipt(output, sha)
    writeFileSync(receiptPath, `${JSON.stringify(receipt, null, 2)}\n`)
    console.log(`Linear release receipt: ${receipt.url}`)
  } catch {
    // Do not echo subprocess output; it can contain access details.
    console.error("Linear release receipt failed. Production is verified, but do not record it as shipped until a receipt exists.")
    process.exitCode = 1
  }
}
