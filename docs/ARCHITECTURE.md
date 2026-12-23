# Architecture

Source: [getpersonalbrand.com Linear project](https://linear.app/chainbytes/project/getpersonalbrandcom-c009398932dc). Copied on 2026-11-26; punctuation normalised.

## Decisions made in the plan

1. **One app host.** `getpersonalbrand.com` serves marketing, login, dashboard and editor. `app.getpersonalbrand.com` redirects to it.
2. **Public sites have three addresses.** `<username>.getpersonalbrand.com`, a verified custom domain, and `getpersonalbrand.com/site/<username>`, which works everywhere (local, previews, and before the wildcard DNS exists). `NEXT_PUBLIC_SITE_URL_MODE` (`path` or `subdomain`) picks which one the app shows and links to. Default is `path`, so launch does not wait for DNS.
3. **Draft and published copies.** The editor saves a draft. Publish copies it to a snapshot, and public pages only read the snapshot.
4. **No new vendors beyond Vercel.** Postgres through the Vercel Marketplace (Neon), our own S3 store on lando for images, rate limits in Postgres, Resend for email only if Eric adds a key. Every outside service is optional in code: without its env vars the feature says it is not configured and the build still passes.
5. **Free only.** No billing code.

## Contracts every ticket follows

* **Routes:** `/s/[username]` renders a site by username; `/d/[domain]` renders by custom domain. Only the proxy rewrites to them.
* **Tracking:** `POST /api/analytics/track` with `{ siteId, eventType: "page_view" | "link_click", linkId?, referrer? }` tracks published sites. `POST /api/analytics/marketing` with `{ path, eventType: "page_view" | "builder_start" | "signup", referrer? }` tracks the cookieless public marketing funnel. It also accepts `resume_link_impression` and `resume_link_click` at `/dashboard`, attaching the user ID from the server session rather than the request body and storing no visitor hash on those events. `/admin/analytics` is the read-only report and counts distinct signed-in owners with impressions for the fake-door click-through rate.
* **Google Analytics 4** runs separately on the apex host for known marketing and app paths. Keep customer routes out of both the consent check and the tag. The production image sets `NEXT_PUBLIC_GOOGLE_ANALYTICS_ID` at build time. Without it the integration is off. `GET /api/analytics/consent` uses [local country data](../data/dbip/README.md) to require opt-in for EU, UK and unknown locations. Only the isolated `/api/analytics/frame` document loads Google’s script. Send explicit page views with fixed titles and allowlisted paths, omitting referrers, queries and fragments.
* **Contact:** `POST /api/contact` with `{ siteId, name, email, message, website }` (`website` is a honeypot and must be empty).
* **Reports:** public pages link to `/report?site=<username>`.
* **Block data shapes** in `src/types/blocks.ts` do not change. `theme.template` is `modern`, `bold` or `classic`.
* **Shared code from Foundation:** `src/lib/env.ts`, `site-url.ts`, `usernames.ts`, `safe-url.ts`, `rate-limit.ts`, `email.ts`, `src/components/ui/ImageField.tsx`, and the full Prisma schema. Other tickets do not edit `prisma/schema.prisma`, `package.json` scripts, `next.config.ts` or the CI workflow; if one needs a change there, it says so in its PR.
* Each ticket owns the files it lists. If two tickets touch the same file, the ticket says which lines.
