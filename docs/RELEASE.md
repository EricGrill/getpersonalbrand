# Production release

Tracking: CHA-6872. Launch checks: CHA-5784. Owner decisions: CHA-5787.

The site counts as shipped only when all three hold: protected `main` deployed through GitLab CI, `https://getpersonalbrand.com/release.json` serves that exact commit over HTTPS, and the Linear pipeline [getpersonalbrand.com production](https://linear.app/chainbytes/pipeline/getpersonalbrandcom-production/releases) holds a release for the same commit.

## Where things live

| Item | Value |
| --- | --- |
| Canonical source | GitLab `eric/getpersonalbrand`, default branch `main` (protected: Maintainers push/merge, no force push) |
| GitHub | `EricGrill/getpersonalbrand`: public backup copy, written one way from GitLab. GitHub Actions are off. Do not merge there. |
| Vercel | Project `getpersonalbrand` (`prj_as0fdYDLAdsZYfsJ1jdlwdyLX8V9`) in team `team_D3S3yAsWdjs32faa9rgbVp4N`. No Git link: only GitLab CI deploys. |
| Database | Prisma Postgres, **Free** plan, Vercel Marketplace resource `getpersonalbrand-db`. Its `DATABASE_URL` is injected by the integration. |
| DNS | Nameservers `ns1/ns2.vercel-dns.com` (registrar: Namecheap). Apex serves the app; `www` 308-redirects to the apex. |
| Email | Resend domain `getpersonalbrand.com` (send-only key scoped to that domain). Sender `noreply@getpersonalbrand.com`. |

## Pipeline

`.gitlab-ci.yml`:

- `verify` (every branch and merge request): migrate an empty Postgres 16, then lint, typecheck, tests and build.
- `production` (protected `main` pushes only, after `verify`): `scripts/deploy-production.sh`
  1. Refuses unless the branch is protected `main` of `eric/getpersonalbrand` and is still the tip of `main`.
  2. Writes the commit into `public/release.json`.
  3. `vercel deploy --prod`. Vercel builds with its own production env through `scripts/vercel-build.sh`, which runs `prisma migrate deploy` for production builds only. A failed migration fails the build, and the previous deployment keeps serving.
  4. `scripts/verify-release.mjs`: the apex returns 200 and is GetPersonalBrand, `/release.json` equals the commit, and `www` redirects to the apex. The result is saved as the `release-verification.json` artifact.
  5. If `LINEAR_ACCESS_KEY` is set, `scripts/report-release.mjs` syncs the release to the Linear pipeline with the pinned Linear Release CLI, and fails the job unless Linear returns a receipt for the same commit.

Nothing rolls back automatically. To roll back, promote the previous deployment in Vercel.

## Protected CI variables

| Variable | Notes |
| --- | --- |
| `VERCEL_TOKEN` | Existing team CI token `gitlab-ci-jocasta`; masked, protected |
| `VERCEL_ORG_ID` / `VERCEL_PROJECT_ID` | IDs above |
| `LINEAR_ACCESS_KEY` | Access key of the `getpersonalbrand.com production` pipeline. Linear issues these only in its UI (pipeline settings). Until it is set, record each receipt by hand after the job passes. |

## Not configured (features stay off until set)

- `BLOB_READ_WRITE_TOKEN`: image uploads. Vercel Blob is usage-billed on Pro, so it was left off under the free-tier rule. Blob service failures return 502 rather than a generic upload error.
- `CRON_SECRET`: required for the daily analytics and rate-limit pruning schedule in `vercel.json`. The owner must set this in Vercel before deployment. Until then, scheduled calls return 503 and delete nothing.
- `VERCEL_TOKEN` / `VERCEL_PROJECT_ID` / `VERCEL_TEAM_ID` in the **app** runtime: custom domains for users. Needs a project-scoped token.
- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`: Google sign-in.
- `ADMIN_EMAILS`: admin review queue. Set to the owner's address in Vercel.
- Subdomain links (`NEXT_PUBLIC_SITE_URL_MODE=subdomain`) need `*.getpersonalbrand.com` added to the project. Sites use `/site/<username>` until then.
