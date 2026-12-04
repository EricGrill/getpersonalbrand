import { expect, test } from "@playwright/test"

// Security boundaries checked against the running app (not mocks).
// A tenant host is any host other than the app host: a custom domain or <username>.<apex>.

const TENANT = { host: "someone-else.example" }

test("internal render routes are reachable only through the proxy", async ({ request }) => {
  for (const path of ["/s/anyone", "/d/example.com"]) {
    expect((await request.get(path)).status(), path).toBe(404)
  }
})

test("tenant hosts cannot reach app, auth, admin or private API routes", async ({ request }) => {
  for (const path of ["/dashboard", "/editor", "/login", "/admin", "/api/auth/session", "/api/messages", "/api/analytics/stats", "/report"]) {
    expect((await request.get(path, { headers: TENANT })).status(), `GET ${path}`).toBe(404)
  }
  for (const path of ["/api/auth/register", "/api/sites/publish", "/api/upload", "/api/domains/add"]) {
    expect((await request.post(path, { headers: TENANT, data: {} })).status(), `POST ${path}`).toBe(404)
  }
})

test("private API routes require a session and admin routes require an admin", async ({ request }) => {
  for (const path of ["/api/sites/save", "/api/sites/publish", "/api/onboarding/complete", "/api/domains/add", "/api/upload"]) {
    expect((await request.post(path, { data: {} })).status(), `POST ${path}`).toBe(401)
  }
  for (const path of ["/api/messages", "/api/analytics/stats"]) {
    expect((await request.get(path)).status(), `GET ${path}`).toBe(401)
  }
  for (const path of ["/api/admin/sites/x/suspend", "/api/admin/sites/x/unsuspend", "/api/admin/users/x/disable", "/api/admin/reports/x/resolve"]) {
    expect([401, 403, 404], `POST ${path}`).toContain((await request.post(path, { data: { reason: "x", note: "x" } })).status())
  }
})

test("the analytics prune job is closed without CRON_SECRET", async ({ request }) => {
  expect([401, 503]).toContain((await request.get("/api/cron/prune-analytics")).status())
})
