# Production release

Tracking: CHA-6872. Launch checks: CHA-5784. Owner decisions: CHA-5787.

The site counts as shipped only when all three hold: protected `main` deployed through GitLab CI, `https://getpersonalbrand.com/release.json` serves that exact commit over HTTPS, and the Linear pipeline [getpersonalbrand.com production](https://linear.app/chainbytes/pipeline/getpersonalbrandcom-production/releases) holds a release for the same commit.

## Where things live

| Item | Value |
| --- | --- |
| Canonical source | GitLab `eric/getpersonalbrand`, default branch `main` (protected: Maintainers push/merge, no force push) |
| GitHub | `EricGrill/getpersonalbrand`: public backup copy, written one way from GitLab. GitHub Actions are off. Do not merge there. |
| Hosting | Coolify (kamino) service `getpersonalbrand` (`6brchxjxsapmahh9wb6r4wls`, project `public-sites`) on the DigitalOcean droplet lando (`157.245.85.115`), since 2026-12-20. Compose: `deploy/coolify/docker-compose.yml` (PATCHed to Coolify by hand when it changes). Image: `deploy/app.Dockerfile`. Runtime secrets: `/opt/sites/getpersonalbrand/app.env` on lando (root, 600). |
| Vercel (rollback only) | Project `getpersonalbrand` (`prj_as0fdYDLAdsZYfsJ1jdlwdyLX8V9`) is kept, not deployed to. Rollback = point DNS back at Vercel. |
| Database | Prisma Postgres, **Free** plan, Vercel Marketplace resource `getpersonalbrand-db`. Its `DATABASE_URL` is injected by the integration. |
| DNS | Namecheap BasicDNS. `@` and `www` are A `157.245.85.115`; Traefik on lando serves the apex and 308-redirects `www` and http to it. |
| Email | Resend domain `getpersonalbrand.com` (send-only key scoped to that domain). Sender `noreply@getpersonalbrand.com`. |

## Pipeline

`.gitlab-ci.yml`:

- `verify` (every branch and merge request): migrate an empty Postgres 16, then lint, typecheck, tests and build.
- Protected `main` pushes of `eric/getpersonalbrand` only, after `verify`:
  1. `build-image`: refuses unless the commit is still the tip of `main`, writes the commit into `public/release.json`, builds `deploy/app.Dockerfile` and pushes `registry/eric/getpersonalbrand/app:<sha>`.
  2. `production`: SSH to kamino with the protected `KAMINO_DEPLOY_KEY`; its forced command `coolify-release getpersonalbrand <sha>` copies the image to lando, sets `IMAGE_TAG`, redeploys, waits for healthy, smoke-tests and rolls back to the previous image on failure. The container runs `prisma migrate deploy` before the server starts; a failed migration keeps it unhealthy, so the release rolls back.
  3. `verify-production`: `scripts/verify-release.mjs`: the apex returns 200 and is GetPersonalBrand, `/release.json` equals the commit, and `www` redirects to the apex. The result is saved as the `release-verification.json` artifact.
  4. `linear-release` (if `LINEAR_ACCESS_KEY` is set): `scripts/report-release.mjs` syncs the release to the Linear pipeline with the pinned Linear Release CLI, and fails unless Linear returns a receipt for the same commit.

Rollback: rerun the `production` job of an earlier pipeline, or as a last resort point DNS back at Vercel.

## Protected CI variables

| Variable | Notes |
| --- | --- |
| `KAMINO_DEPLOY_KEY` | File variable: SSH key that may only run `coolify-release` on kamino, from poe |
| `VERCEL_TOKEN` / `VERCEL_ORG_ID` / `VERCEL_PROJECT_ID` | Unused since the move; kept only for a Vercel rollback |
| `LINEAR_ACCESS_KEY` | Access key of the `getpersonalbrand.com production` pipeline. Linear issues these only in its UI (pipeline settings). Until it is set, record each receipt by hand after the job passes. |

## Not configured (features stay off until set)

- `BLOB_READ_WRITE_TOKEN`: image uploads. Vercel Blob is usage-billed on Pro, so it was left off under the free-tier rule.
- `VERCEL_TOKEN` / `VERCEL_PROJECT_ID` / `VERCEL_TEAM_ID` in the **app** runtime: custom domains for users. Needs a project-scoped token.
- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`: Google sign-in.
- `ADMIN_EMAILS`: admin review queue. Set to the owner's address in app.env.
- Subdomain links (`NEXT_PUBLIC_SITE_URL_MODE=subdomain`) need `*.getpersonalbrand.com` added to the project. Sites use `/site/<username>` until then.
