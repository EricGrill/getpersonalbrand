# Launch checklist

Tracking: CHA-5784. How releases are deployed is in [RELEASE.md](RELEASE.md). This page covers what has to be set up and checked by hand before you tell people about the site.

## 1. What is already checked automatically

Every merge request and every push to `main` runs these GitLab CI jobs. Production deploys only after both pass.

* `verify`: lint, typecheck, all unit and integration tests against an empty Postgres 16, and a production build.
* `e2e`: a real browser test (Playwright) of a production build on an empty Postgres 16, with every optional service turned off. It:
  * registers, onboards, edits the draft and checks the public page has not changed yet;
  * publishes and checks `/site/<username>` shows the edit at once;
  * clicks a link and checks the page view and the click appear in Analytics;
  * unpublishes and checks the page now returns 404;
  * checks that tenant hosts (custom domains, `<username>.` subdomains) cannot reach the dashboard, sign-in, admin or private APIs, that `/s/...` and `/d/...` cannot be opened directly, and that private and admin APIs refuse anonymous callers.

To run the browser test yourself, see [e2e/README.md](../e2e/README.md).

What CI cannot check, because it needs real outside services, is in section 4.

## 2. Environment variables (Vercel project `getpersonalbrand`, Production)

The app builds and runs with only the two required variables. Each optional feature stays off, and says it is not configured, until its variables are set. Set a variable, then redeploy (push to `main` or re-run the `production` job), because some values are built into the page code.

| Variable | Required? | What it turns on | Value |
| --- | --- | --- | --- |
| `DATABASE_URL` | Required | Everything | Added automatically by the Prisma Postgres integration. Do not edit it. |
| `NEXTAUTH_SECRET` | Required | Sign-in | A long random string (`openssl rand -base64 32`). Changing it signs everyone out. |
| `NEXTAUTH_URL` | Recommended | Correct links in sign-in and email | `https://getpersonalbrand.com` |
| `NEXT_PUBLIC_APP_DOMAIN` | Recommended | The host used in every link | `getpersonalbrand.com`: a bare host, no `https://`, no trailing slash |
| `NEXT_PUBLIC_SITE_URL_MODE` | Optional | How public sites are addressed | Leave unset (`path`: sites live at `getpersonalbrand.com/site/<username>`). Set `subdomain` only after `*.getpersonalbrand.com` is added to the Vercel project. |
| `RESEND_API_KEY`, `EMAIL_FROM` | Optional | Password reset, email verification, new-message notices | Resend send-only key for the domain; `EMAIL_FROM=GetPersonalBrand <noreply@getpersonalbrand.com>`. Without them, no email is sent, so users cannot reset a forgotten password. |
| `ADMIN_EMAILS` | Optional | The `/admin` review queue | Your address. Comma-separated for more than one. The account must have a verified email. |
| `BLOB_READ_WRITE_TOKEN` | Optional (costs money on Pro) | Image uploads | Added automatically when you connect a Vercel Blob store. Without it, users paste image URLs. |
| `VERCEL_TOKEN`, `VERCEL_PROJECT_ID`, `VERCEL_TEAM_ID` | Optional | Users connecting their own domains | A token scoped to this project and team; the project and team IDs from RELEASE.md. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Optional | "Continue with Google" | From a Google Cloud OAuth client with redirect URI `https://getpersonalbrand.com/api/auth/callback/google`. Set both or neither. |
| `ANALYTICS_SALT` | Optional | Keeps visitor counts steady if `NEXTAUTH_SECRET` is ever changed | A long random string. Set it once and leave it. |
| `CRON_SECRET` | Optional | The manual analytics clean-up route | A long random string. Nothing runs on a schedule (CHA-6956). |

Never put any of these in a variable whose name starts with `NEXT_PUBLIC_` unless the table says so. Those values are visible to every visitor. The CI check and this launch review found no secrets in the browser code.

## 3. Vercel setup order

Do these in order. Each step works on its own, so you can stop after any of them.

1. **Database.** The Prisma Postgres integration is connected (`getpersonalbrand-db`) and `DATABASE_URL` is present for Production.
2. **Required variables.** Set `NEXTAUTH_SECRET`, `NEXTAUTH_URL` and `NEXT_PUBLIC_APP_DOMAIN` as in the table.
3. **Domain.** `getpersonalbrand.com` is on the project, and `www` redirects to it (see RELEASE.md).
4. **First deploy.** Merge to `main` on GitLab. The `production` job migrates the database and deploys. Check that `https://getpersonalbrand.com/release.json` shows the merged commit.
5. **Admin.** Set `ADMIN_EMAILS` and redeploy. Register with that address, verify the email (this needs step 6, or mark the email verified by hand in the database), and open `/admin`.
6. **Email.** Set `RESEND_API_KEY` and `EMAIL_FROM`, then redeploy.
7. **Optional features**, any order: Blob uploads, custom domains, Google sign-in, then the `*.getpersonalbrand.com` wildcard with `NEXT_PUBLIC_SITE_URL_MODE=subdomain`.

## 4. Manual checks with real services

Run these on production after the deploy. Use a test account, not a real customer.

**Basic flow (always)**

* [ ] Register a new account, finish onboarding, publish, and open the "View Site" link in a private window.
* [ ] On the public page, click "Report this page". It opens `getpersonalbrand.com/report?site=<username>`.
* [ ] Send yourself a message with the contact form (turn it on in the Contact block first). It appears under Messages.

**Password reset email (after step 6)**

* [ ] On `/forgot-password`, enter the test account's address. The email arrives from `noreply@getpersonalbrand.com` and is not in spam.
* [ ] The link opens `https://getpersonalbrand.com/reset-password?...` (not localhost or a preview URL). Setting a new password works, and the old password no longer signs in.
* [ ] A new registration receives a verification email, and its link marks the email verified.

**Image upload (only if Blob is connected)**

* [ ] In the editor, upload a JPEG under 4 MB as the profile photo. It shows in the editor and on the public page after publishing.
* [ ] A file over 4 MB, or a non-image file, gives a clear error.

**Custom domain (only if the Vercel domain variables are set)**

* [ ] Use a domain you own. In Settings, add it. The page shows DNS records.
* [ ] Add those records at the registrar, wait, and press "Check again". The status becomes verified.
* [ ] `https://<your-domain>` shows the site. `https://<your-domain>/dashboard` and `/login` return "Not found".
* [ ] Remove the domain in Settings. It stops serving the site.

**Admin**

* [ ] Signed in as a non-admin, `/admin` returns "Not found".
* [ ] Signed in as the admin, the report you sent above is in the queue.

## 5. How to suspend a site

Suspending takes a site offline at once, on every address (`/site/<username>`, its subdomain and its custom domains). The owner's account and content are kept.

1. Sign in with an address listed in `ADMIN_EMAILS`.
2. Go to `https://getpersonalbrand.com/admin`.
3. Find the site in the report queue, or search by username or email under "Search sites".
4. Press **Suspend site** and enter a reason. The reason is shown only to admins.
5. Open the site in a private window to confirm it now shows "This site is not available".

To restore it, press **Lift suspension** on the same row. To stop a person from signing in at all, press **Disable user**. Note that a user who is already signed in keeps their session until CHA-6954 is done. Suspending their site still takes it offline at once.

Every admin action is written to the Vercel function logs with the admin's ID (search the logs for `site.suspend`).

## 6. Known gaps at launch

These were found in the launch check and are tracked rather than fixed here:

* CHA-6954: disabling a user or resetting a password does not end sessions that already exist.
* CHA-6955: anyone can block a custom domain by adding it and never verifying it; a published site with no snapshot shows its draft.
* CHA-6956: bad env values are not reported at startup; old rate-limit and analytics rows are never deleted on a schedule.
