// Writes public/release.json with the commit being deployed, so production can prove what it serves.
import { execFileSync } from "node:child_process"
import { mkdirSync, writeFileSync } from "node:fs"

const sha = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim()
if (process.env.CI_COMMIT_SHA && process.env.CI_COMMIT_SHA !== sha) {
  throw new Error("CI commit does not match checkout")
}
mkdirSync("public", { recursive: true })
writeFileSync("public/release.json", `${JSON.stringify({ sha })}\n`)
console.log(`public/release.json -> ${sha}`)
