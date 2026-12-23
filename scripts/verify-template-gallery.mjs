// Manual browser acceptance check. Requires Playwright in NODE_PATH (no paid services).
// BASE_URL=http://localhost:38376 NODE_PATH=/path/to/playwright/node_modules node scripts/verify-template-gallery.mjs
// Set CAPTURE_TEMPLATES=1 to refresh the committed gallery screenshots from this build.
import { createRequire } from "node:module"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

// Resolve optional browser tooling from NODE_PATH without adding an app dependency.
const { chromium } = createRequire(import.meta.url)("playwright")
const scriptDir = path.dirname(fileURLToPath(import.meta.url))
const examples = JSON.parse(fs.readFileSync(new URL("../src/lib/demo-sites.json", import.meta.url), "utf8"))
const base = process.env.BASE_URL || "http://localhost:38376"
assert.ok(["localhost", "127.0.0.1"].includes(new URL(base).hostname), "Use a disposable local app/database only")

async function main() {
  const browser = await chromium.launch({
    headless: true,
    ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH } : {}),
  })
  const results = []
  try {
    const page = await browser.newPage({ viewport: { width: 900, height: 1200 } })
    const errors = []
    page.on("pageerror", (error) => errors.push(error.message))
    for (const example of examples) {
      const route = `/site/${example.username}`
      const response = await page.goto(base + route, { waitUntil: "networkidle" })
      assert.equal(response.status(), 200)
      await page.getByRole("heading", { name: example.name, exact: true }).waitFor()
      await page.getByRole("complementary").getByText("Example site made with GetPersonalBrand").waitFor()
      assert.equal(await page.locator("[data-template]").getAttribute("data-template"), example.template)
      assert.match(await page.title(), /Example:/)
      await page.evaluate(() => document.fonts.ready)
      assert.ok(await page.locator("img").evaluateAll((images) => images.every((img) => img.complete && img.naturalWidth > 0)))
      if (process.env.CAPTURE_TEMPLATES === "1") {
        await page.screenshot({ path: path.join(scriptDir, "../public/templates", `${example.template}.png`) })
      }
      await page.setViewportSize({ width: 375, height: 812 })
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      await page.setViewportSize({ width: 900, height: 1200 })
      results.push({ route, status: 200, template: example.template, labelled: true, imagesLoaded: true, mobileOverflow: false })
    }
    for (const route of ["/templates", "/", "/features"]) {
      const response = await page.goto(base + route, { waitUntil: "networkidle" })
      assert.equal(response.status(), 200)
      await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Templates", exact: true }).waitFor()
      if (route !== "/templates") {
        assert.ok(await page.locator('main a[href="/templates"]').count() > 0)
      } else {
        assert.equal(await page.getByRole("link", { name: /^View live example:/ }).count(), 3)
        for (const link of await page.getByRole("link", { name: /^Use this template:/ }).all()) {
          assert.equal(await link.getAttribute("href"), "/register")
        }
        for (const image of await page.locator("main img").all()) {
          await image.scrollIntoViewIfNeeded()
          await image.evaluate((img) => img.decode())
        }
        await page.evaluate(() => scrollTo(0, 0))
        assert.ok(await page.locator("main img").evaluateAll((images) => images.length === 3 && images.every((img) => img.complete && img.naturalWidth > 0)))
      }
      await page.setViewportSize({ width: 375, height: 812 })
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      if (route === "/templates" && process.env.SCREENSHOT_DIR) {
        fs.mkdirSync(process.env.SCREENSHOT_DIR, { recursive: true })
        await page.screenshot({ path: path.join(process.env.SCREENSHOT_DIR, "gallery-mobile.png"), fullPage: true })
      }
      await page.setViewportSize({ width: 1200, height: 900 })
      if (route === "/templates" && process.env.SCREENSHOT_DIR) {
        await page.screenshot({ path: path.join(process.env.SCREENSHOT_DIR, "gallery-desktop.png"), fullPage: true })
      }
      results.push({ route, status: 200, navigationVerified: true, mobileOverflow: false })
    }
    const sitemap = await page.request.get(base + "/sitemap.xml")
    assert.equal(sitemap.status(), 200)
    const xml = await sitemap.text()
    for (const example of examples) assert.ok(xml.includes(`/site/${example.username}`))
    assert.ok(xml.includes("/templates"))
    assert.equal((await page.request.get(base + "/register")).status(), 200)
    assert.deepEqual(errors, [])
    console.log(JSON.stringify({ results, sitemap: "passed", register: 200, browserErrors: errors }, null, 2))
  } finally {
    await browser.close()
  }
}
main().catch((error) => { console.error(error); process.exitCode = 1 })
