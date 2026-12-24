# Production release

Tracking: CHA-6872. Launch checks: CHA-5784. Owner decisions: CHA-5787.

The site counts as shipped only when all three hold: protected `main` deployed through GitLab CI, `https://getpersonalbrand.com/release.json` serves that exact commit over HTTPS, and the Linear pipeline [getpersonalbrand.com production](https://linear.app/chainbytes/pipeline/getpersonalbrandcom-production/releases) holds a release for the same commit.

## Where things live

| Item | Value |
| --- | --- |
| Canonical source | GitLab `eric/getpersonalbrand`, default branch `main` (protected: Maintainers push/merge, no force push) |
| GitHub | `EricGrill/getpersonalbrand`: public backup copy, written one way from GitLab. GitHub Actions are off. Do not merge there. |
| Hosting | Coolify (kamino) service `getpersonalbrand` (`6brchxjxsapmahh9wb6r4wls`, project `public-sites`) on the DigitalOcean droplet lando (`157.245.85.115`), since 2026-12-20. Compose: `deploy/coolify/docker-compose.yml` (PATCHed to Coolify by hand when it changes). Image: `deploy/app.Dockerfile`. Runtime secrets: `/opt/sites/getpersonalbrand/app.env` on lando (root, 600). |
| Vercel | Project deleted 2026-12-20 after the move. Nothing deploys there. |
| Database | Prisma Postgres, **Free** plan, Vercel Marketplace store `getpersonalbrand-db` (still in Vercel Storage, no longer linked to a project). Its `DATABASE_URL` is in app.env on lando. |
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

Rollback: rerun the `production` job of an earlier pipeline.

## Protected CI variables

| Variable | Notes |
| --- | --- |
| `KAMINO_DEPLOY_KEY` | File variable: SSH key that may only run `coolify-release` on kamino, from poe |
| `LINEAR_ACCESS_KEY` | Access key of the `getpersonalbrand.com production` pipeline. Linear issues these only in its UI (pipeline settings). Until it is set, record each receipt by hand after the job passes. |

## Not configured (features stay off until set)

- `FILES_S3_*`: image uploads, stored on lando (`files.chainbytes.com`) since 2026-12-23.
- `VERCEL_TOKEN` / `VERCEL_PROJECT_ID` / `VERCEL_TEAM_ID` in the **app** runtime: custom domains for users (written against the Vercel API, which is gone; needs a new domain backend). Needs a project-scoped token.
- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`: Google sign-in. The client lives in its own Google Cloud project, GetPersonalBrand; its redirect address is `https://getpersonalbrand.com/api/auth/callback/google`. Only name, email and picture are requested, and no Google tokens are stored.
- `ADMIN_EMAILS`: admin review queue. Set to the owner's address in app.env.
- Subdomain links (`NEXT_PUBLIC_SITE_URL_MODE=subdomain`) need `*.getpersonalbrand.com` added to the project. Sites use `/site/<username>` until then.
