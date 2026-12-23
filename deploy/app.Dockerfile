# getpersonalbrand.com production image (Coolify on lando since 2026-12-20; was Vercel).
# Built by GitLab CI (build-image). Runtime secrets come from /opt/sites/getpersonalbrand/app.env
# on lando via env_file; nothing secret is baked in. NEXT_PUBLIC_* values are public and set here.
FROM node:22-alpine AS build
WORKDIR /app
RUN apk add --no-cache openssl libc6-compat
ENV NEXT_TELEMETRY_DISABLED=1 \
    NEXT_PUBLIC_APP_DOMAIN=getpersonalbrand.com \
    NEXT_PUBLIC_GOOGLE_ANALYTICS_ID=G-YDL52ZJCT1 \
    NEXT_PUBLIC_SITE_URL_MODE=path
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npx --no-install prisma generate && npx --no-install next build

FROM node:22-alpine
WORKDIR /app
RUN apk add --no-cache openssl libc6-compat tini
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    CHECKPOINT_DISABLE=1 \
    PRISMA_HIDE_UPDATE_MESSAGE=1
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
# Prisma CLI + engines + schema/migrations: the entrypoint applies pending migrations
# before the server starts (Vercel did this in vercel-build for production builds).
COPY --from=build --chown=node:node /app/node_modules/prisma ./node_modules/prisma
COPY --from=build --chown=node:node /app/node_modules/@prisma ./node_modules/@prisma
COPY --from=build --chown=node:node /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=build --chown=node:node /app/prisma ./prisma
COPY --chown=node:node deploy/entrypoint.sh /usr/local/bin/entrypoint.sh
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"
ENTRYPOINT ["/sbin/tini", "--", "/bin/sh", "/usr/local/bin/entrypoint.sh"]
