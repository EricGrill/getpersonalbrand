#!/bin/sh
# Vercel runs this as the build (package.json "vercel-build").
# Migrations run only for production builds, so a preview build can never migrate the production database.
set -eu

npx --no-install prisma generate
if [ "${VERCEL_ENV:-}" = production ]; then
  npx --no-install prisma migrate deploy
else
  echo "VERCEL_ENV=${VERCEL_ENV:-unset}: skipping prisma migrate deploy"
fi
npx --no-install next build
