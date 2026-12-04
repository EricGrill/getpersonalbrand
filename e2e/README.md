# Browser smoke test

`npm run test:e2e` runs Playwright against a production build (`next start` on port 3100) and a real Postgres database.

* `new-user.spec.ts` covers the path a new user takes: register, onboard, edit, publish, view `/site/<username>`, click a link, see the view and click in Analytics, then unpublish.
* `boundaries.spec.ts` covers the security boundaries: tenant hosts, internal routes, anonymous and non-admin callers.

No test calls a real outside service. The outbound link target is served locally. Leave every optional service variable unset.

## Run it locally

Use a disposable database. The test creates users and never cleans them up.

```sh
export DATABASE_URL=postgresql://postgres:postgres@localhost:5432/getpersonalbrand_e2e
export NEXTAUTH_SECRET=local-e2e-only
# Public values are built into the page code, so the build must use the test host.
export NEXTAUTH_URL=http://localhost:3100 NEXT_PUBLIC_APP_DOMAIN=localhost:3100 NEXT_PUBLIC_SITE_URL_MODE=path

npx prisma migrate deploy
npm run build
npx playwright install chromium   # first time only
npm run test:e2e
```

If a server is already listening on port 3100, it is reused locally (but never in CI). Set `E2E_PORT` to use another port, and build with the same port in `NEXT_PUBLIC_APP_DOMAIN`.

Analytics ignores headless browsers as bots, so `playwright.config.ts` sends a normal desktop Chrome user agent.

CI runs this as the `e2e` job in `.gitlab-ci.yml`. On failure, the job keeps the Playwright report and traces as artifacts.
