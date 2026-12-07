#!/bin/sh
# New Cal container entrypoint.
#
# Runs the database migrations once, seeds the App Store according to
# NEWCAL_APPS_* (so only the integrations the operator chose appear), then
# starts Next.js. Every step can be skipped, which is useful when migrations
# are run by a separate job or when an operator manages the App Store by hand.
set -eu

log() {
  printf '%s newcal: %s\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$*"
}

# Rewrite the URL that was baked into the static bundle at build time. This is
# what lets one image serve any domain without rebuilding it.
if [ -n "${BUILT_NEXT_PUBLIC_WEBAPP_URL:-}" ] && [ -n "${NEXT_PUBLIC_WEBAPP_URL:-}" ]; then
  ./scripts/replace-placeholder.sh "${BUILT_NEXT_PUBLIC_WEBAPP_URL}" "${NEXT_PUBLIC_WEBAPP_URL}" || true
fi

if [ "${NEWCAL_SKIP_MIGRATIONS:-0}" != "1" ]; then
  DATABASE_HOST="${DATABASE_HOST:-db:5432}"
  log "waiting for database at ${DATABASE_HOST}"
  ./scripts/wait-for-it.sh "${DATABASE_HOST}" -- echo "database is up"

  log "applying database migrations"
  ./node_modules/.bin/prisma migrate deploy --schema /calcom/packages/prisma/schema.prisma
else
  log "skipping migrations (NEWCAL_SKIP_MIGRATIONS=1)"
fi

if [ "${NEWCAL_SEED_APPS:-1}" = "1" ]; then
  log "syncing App Store with NEWCAL_APPS_MODE=${NEWCAL_APPS_MODE:-core}"
  ./node_modules/.bin/ts-node --transpile-only /calcom/scripts/seed-app-store.ts
else
  log "skipping App Store sync (NEWCAL_SEED_APPS=0)"
fi

log "starting New Cal"
exec yarn start
