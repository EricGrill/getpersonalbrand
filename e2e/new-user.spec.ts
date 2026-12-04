import { expect, test, type Page } from "@playwright/test"

// The whole path a new user takes: register, onboard, edit, publish, visit the public page,
// click a link, see the view and the click in analytics, then unpublish.
// No real third-party calls: the outbound link target is fulfilled locally.

const OUTBOUND = "https://example.com/e2e-smoke"
// NEXT_PUBLIC_APP_DOMAIN is inlined at build time; the build must use this host (see e2e/README.md).
const APP_HOST = `localhost:${process.env.E2E_PORT || 3100}`

async function waitForSaved(page: Page) {
  await expect(page.getByRole("status", { name: "Draft save status" })).toHaveText("Saved", { timeout: 15_000 })
}

test("a new user can build, publish, measure and unpublish a site", async ({ page, context }) => {
  const username = `e2e${Date.now().toString(36)}`
  const email = `${username}@example.com`
  const headline = `Smoke headline ${username}`

  await context.route("https://example.com/**", (route) =>
    route.fulfill({ status: 200, contentType: "text/html", body: "<title>Outbound</title>outbound ok" }),
  )

  // Register (signs in automatically).
  await page.goto("/register")
  await expect(page.getByText(`${APP_HOST}/site/yourname`)).toBeVisible()
  await page.locator('input[name="name"]').fill("Smoke Tester")
  await page.locator('input[name="email"]').fill(email)
  await page.locator('input[name="username"]').fill(username)
  await page.locator('input[name="password"]').fill("correct-horse-battery-9")
  await page.getByRole("button", { name: /create account/i }).click()

  // Onboard: template, profile, one link.
  await page.waitForURL(/\/onboarding/)
  await page.getByRole("button", { name: /Modern/ }).click()
  await page.getByRole("button", { name: /Continue/ }).click()
  await page.getByLabel("Your Name").fill("Smoke Tester")
  await page.getByRole("button", { name: /Continue/ }).click()
  await page.getByLabel("Link 1 URL").fill(OUTBOUND)
  await page.getByRole("button", { name: /Finish|Complete|Create|Launch/i }).click()

  // Edit the draft: the public page must not change until we publish.
  await page.waitForURL(/\/editor/)
  await expect(page.getByText(`${APP_HOST}/site/${username}`)).toBeVisible()
  await waitForSaved(page)
  await page.getByLabel("Headline").fill(headline)
  await page.getByRole("button", { name: "Save", exact: true }).click()
  await waitForSaved(page)

  const publicPage = await context.newPage()
  await publicPage.goto(`/site/${username}`)
  await expect(publicPage.getByRole("heading", { name: "Smoke Tester" })).toBeVisible()
  await expect(publicPage.getByText(headline)).toHaveCount(0)

  // Publish, then the public page shows the edit.
  await page.getByRole("button", { name: "Publish", exact: true }).click()
  await expect(page.getByText("Site is live")).toBeVisible()

  const viewTracked = publicPage.waitForResponse(
    (r) => r.url().endsWith("/api/analytics/track") && r.request().postDataJSON()?.eventType === "page_view",
  )
  await publicPage.goto(`/site/${username}`)
  await expect(publicPage.getByText(headline)).toBeVisible()
  expect((await viewTracked).status()).toBe(202)
  await expect(publicPage.getByRole("link", { name: /Report/i })).toHaveAttribute("href", new RegExp(`/report\\?site=${username}$`))

  // Click the outbound link; the click is tracked.
  const clickTracked = publicPage.waitForRequest(
    (r) => r.url().endsWith("/api/analytics/track") && (r.postData() ?? "").includes("link_click"),
  )
  const link = publicPage.locator(`a[href="${OUTBOUND}"]`)
  await expect(link).toBeVisible()
  const popup = context.waitForEvent("page").catch(() => null)
  await link.click()
  await clickTracked
  await popup

  // Analytics shows both visits (before and after publishing) from one visitor, and the click.
  await expect(async () => {
    await page.goto("/analytics")
    await expect(statValue(page, "Page views")).toHaveText("2", { timeout: 2_000 })
    await expect(statValue(page, "Unique visitors")).toHaveText("1", { timeout: 2_000 })
    await expect(statValue(page, "Link clicks")).toHaveText("1", { timeout: 2_000 })
  }).toPass({ timeout: 20_000 })

  // Unpublish: the public page is gone.
  await page.goto("/editor")
  await page.getByRole("button", { name: "Unpublish" }).click()
  await expect(page.getByText("You have unpublished changes")).toBeVisible()
  const gone = await publicPage.goto(`/site/${username}`)
  expect(gone?.status()).toBe(404)
  await expect(publicPage.getByText(headline)).toHaveCount(0)
})

function statValue(page: Page, label: string) {
  return page.locator("div.rounded-lg", { has: page.getByText(label, { exact: true }) }).locator("div.text-3xl")
}
