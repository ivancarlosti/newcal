# ============================================================================
# New Cal — single combined image
#
#   builder  installs the monorepo and produces the Next.js app (web/trpc).
#   runner   ships that build with the migration and app-seeding entrypoint.
#
# Distribution is the image pushed by .github/workflows/build.yml to
# ghcr.io/ivancarlosti/newcal and consumed by docker/docker-compose.yml.
# Keep the Dockerfile at the repository root: the shared build workflow builds
# exactly this file with `context: .` and the VERSION / COMMIT build args.
# ============================================================================

FROM --platform=$BUILDPLATFORM node:22 AS builder

WORKDIR /calcom

# Values baked into the browser bundle. They default to New Cal so an image
# built without extra arguments is still branded correctly.
ARG VERSION=dev
ARG NEXT_PUBLIC_APP_NAME="New Cal"
ARG NEXT_PUBLIC_COMPANY_NAME="New Cal"
ARG CALCOM_TELEMETRY_DISABLED=1
ARG MAX_OLD_SPACE_SIZE=6144
ARG NEXT_PUBLIC_API_V2_URL
ARG CSP_POLICY=
ARG NEXT_PUBLIC_SINGLE_ORG_SLUG
ARG ORGANIZATIONS_ENABLED

# The build only needs a resolvable URL to generate the Prisma client; the real
# database is injected at run time. NEXT_PUBLIC_WEBAPP_URL is deliberately a
# placeholder: scripts/start.sh rewrites it when the container boots, so the
# same image works behind any domain.
ENV NEXT_PUBLIC_WEBAPP_URL=http://NEXT_PUBLIC_WEBAPP_URL_PLACEHOLDER \
  NEXT_PUBLIC_APP_NAME=$NEXT_PUBLIC_APP_NAME \
  NEXT_PUBLIC_COMPANY_NAME=$NEXT_PUBLIC_COMPANY_NAME \
  NEXT_PUBLIC_CALCOM_VERSION=$VERSION \
  NEXT_PUBLIC_API_V2_URL=$NEXT_PUBLIC_API_V2_URL \
  CALCOM_TELEMETRY_DISABLED=$CALCOM_TELEMETRY_DISABLED \
  DATABASE_URL=postgresql://placeholder:placeholder@localhost:5432/placeholder \
  DATABASE_DIRECT_URL=postgresql://placeholder:placeholder@localhost:5432/placeholder \
  NEXTAUTH_SECRET=build-placeholder \
  CALENDSO_ENCRYPTION_KEY=build-placeholder \
  NEXT_PUBLIC_SINGLE_ORG_SLUG=$NEXT_PUBLIC_SINGLE_ORG_SLUG \
  ORGANIZATIONS_ENABLED=$ORGANIZATIONS_ENABLED \
  NODE_OPTIONS=--max-old-space-size=${MAX_OLD_SPACE_SIZE} \
  CSP_POLICY=$CSP_POLICY

COPY package.json yarn.lock .yarnrc.yml playwright.config.ts turbo.json i18n.json ./
COPY .yarn ./.yarn
COPY apps/web ./apps/web
COPY apps/api/v2 ./apps/api/v2
COPY packages ./packages
COPY scripts ./scripts

RUN yarn config set httpTimeout 1200000
RUN yarn install
# The web app imports the tRPC and embed workspaces, and serves the App Store
# assets from its public folder.
RUN yarn workspace @calcom/trpc run build
RUN yarn --cwd packages/embeds/embed-core workspace @calcom/embed-core run build
RUN yarn workspace @calcom/web run copy-app-store-static
RUN yarn workspace @calcom/web run build
# Newest Platform API (v2). The legacy API proxy is not part of New Cal.
RUN yarn workspace @calcom/api-v2 run generate-schemas
RUN yarn workspace @calcom/api-v2 run build:docker
RUN yarn workspace @calcom/api-v2 run build
RUN rm -rf node_modules/.cache .yarn/cache apps/web/.next/cache

# ============================================================================
# Runtime
# ============================================================================
FROM node:22 AS runner

WORKDIR /calcom

ARG VERSION=dev
ARG COMMIT=unknown
ARG BUILD_DATE=unknown

LABEL org.opencontainers.image.title="New Cal" \
      org.opencontainers.image.description="Self-hosted scheduling infrastructure with optional integrations" \
      org.opencontainers.image.source="https://github.com/ivancarlosti/newcal" \
      org.opencontainers.image.licenses="MIT" \
      org.opencontainers.image.version="${VERSION}" \
      org.opencontainers.image.revision="${COMMIT}" \
      org.opencontainers.image.created="${BUILD_DATE}"

RUN apt-get update \
 && apt-get install -y --no-install-recommends netcat-openbsd wget ca-certificates tini \
 && rm -rf /var/lib/apt/lists/*

COPY --from=builder /calcom ./

# The placeholder tells start.sh which statically built URL to rewrite at boot.
ENV NODE_ENV=production \
  NEXT_PUBLIC_WEBAPP_URL=http://localhost:3000 \
  BUILT_NEXT_PUBLIC_WEBAPP_URL=http://NEXT_PUBLIC_WEBAPP_URL_PLACEHOLDER \
  NEXT_PUBLIC_APP_NAME="New Cal" \
  NEXT_PUBLIC_COMPANY_NAME="New Cal" \
  CALCOM_TELEMETRY_DISABLED=1 \
  NEWCAL_APPS_MODE=core \
  NEWCAL_ENABLED_APPS= \
  NEWCAL_DISABLED_APPS= \
  NEWCAL_SEED_APPS=1 \
  NEWCAL_SKIP_MIGRATIONS=0 \
  PORT=3000

RUN printf '%s\n' "${VERSION}" > /calcom/.version \
 && printf '%s\n' "${COMMIT}" > /calcom/.commit \
 && chmod +x /calcom/scripts/*.sh

EXPOSE 3000

# `/` is the booking landing page: it exercises Next.js, the database and the
# session layer in one request.
HEALTHCHECK --interval=30s --timeout=30s --start-period=90s --retries=5 \
  CMD wget --spider -q http://127.0.0.1:3000/ || exit 1

ENTRYPOINT ["/usr/bin/tini", "--"]
CMD ["/calcom/scripts/start.sh"]
