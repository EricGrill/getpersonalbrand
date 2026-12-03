#!/bin/sh
# Production release from GitLab CI. Runs only on protected main, after the verify job.
# Steps: stamp the commit into public/release.json, let Vercel build and promote it,
# verify the public HTTPS origin serves that exact commit, then report to Linear.
set -eu

[ "${CI_PIPELINE_SOURCE:-}" = push ] || { echo 'Not a push pipeline' >&2; exit 1; }
[ "${CI_COMMIT_BRANCH:-}" = main ] || { echo 'Not main' >&2; exit 1; }
[ "${CI_COMMIT_REF_PROTECTED:-}" = true ] || { echo 'main is not protected' >&2; exit 1; }
[ "${CI_PROJECT_PATH:-}" = eric/getpersonalbrand ] || { echo 'Not the canonical project' >&2; exit 1; }
: "${VERCEL_TOKEN:?set the protected, masked VERCEL_TOKEN CI variable}"
: "${VERCEL_ORG_ID:?set VERCEL_ORG_ID}"
: "${VERCEL_PROJECT_ID:?set VERCEL_PROJECT_ID}"
PRODUCTION_URL="${PRODUCTION_URL:-https://getpersonalbrand.com}"
[ "$(git rev-parse HEAD)" = "${CI_COMMIT_SHA:?}" ] || { echo 'Checkout differs from CI SHA' >&2; exit 1; }

assert_current_main() {
  git fetch --quiet origin main
  [ "$(git rev-parse origin/main)" = "$CI_COMMIT_SHA" ] || { echo 'Superseded by a newer main; not releasing' >&2; exit 1; }
}

assert_current_main
node scripts/write-release.mjs
npm install --global --silent vercel@68.5.0

# Remote build: secrets stay in Vercel. vercel-build applies migrations for production only.
vercel deploy --prod --yes --token "$VERCEL_TOKEN" \
  --meta source=gitlab --meta gitlabProjectId="$CI_PROJECT_ID" --meta gitlabCommitSha="$CI_COMMIT_SHA" \
  > deployment-url.txt
echo "Vercel deployment: $(cat deployment-url.txt)"

node scripts/verify-release.mjs "$PRODUCTION_URL" "$CI_COMMIT_SHA"

if [ -n "${LINEAR_ACCESS_KEY:-}" ]; then
  sh scripts/install-linear-release.sh
  PATH="$CI_PROJECT_DIR/.ci-tools/node_modules/.bin:$PATH" node scripts/report-release.mjs
else
  echo 'LINEAR_ACCESS_KEY is not set: production is verified, but no Linear release receipt was written.' >&2
  echo 'Record the receipt by hand (docs/RELEASE.md) and add the pipeline access key.' >&2
fi
