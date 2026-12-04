import { defineConfig, devices } from "@playwright/test"

// The smoke test runs against a production build (`next start`) on a local Postgres.
// Required env: DATABASE_URL (a disposable database) and NEXTAUTH_SECRET. See e2e/README.md.
const port = Number(process.env.E2E_PORT || 3100)
const baseURL = `http://localhost:${port}`

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  timeout: 90_000,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL,
    trace: "retain-on-failure",
    // Analytics drops headless and automation user agents as bots, so present a normal desktop browser.
    ...devices["Desktop Chrome"],
    userAgent:
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  },
  webServer: {
    command: `npx next start -p ${port}`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: {
      NEXTAUTH_URL: baseURL,
      NEXT_PUBLIC_APP_DOMAIN: `localhost:${port}`,
      NEXT_PUBLIC_SITE_URL_MODE: "path",
    },
  },
})
