# Docker deployment

New Cal is distributed as a release image built by this repository's GitHub
Actions pipeline (`build.yml`). The repository only keeps the deployment
description: `docker/docker-compose.yml` and `docker/.env.example`. No source
build is needed on the server.

## Requirements

- Docker Engine 24 or newer with the Compose v2 plugin (`docker compose`).
- A host port for the app (default `3000`) and, optionally, a reverse proxy for
  HTTPS.
- About 2 GB of RAM for the app plus Postgres and Redis. Cal.diy's booking
  engine is a Next.js server; 1 GB is the practical minimum.

## Quick start

```bash
git clone https://github.com/ivancarlosti/newcal.git
cd newcal/docker
cp .env.example .env
```

Edit `.env` and set at least:

```dotenv
POSTGRES_PASSWORD=<openssl rand -hex 24>
NEXTAUTH_SECRET=<openssl rand -base64 32>
CALENDSO_ENCRYPTION_KEY=<openssl rand -base64 24>
JWT_SECRET=<openssl rand -base64 32>
NEXT_PUBLIC_WEBAPP_URL=http://localhost:3000
```

Then:

```bash
docker compose pull
docker compose up -d
docker compose ps
docker compose logs -f newcal
```

If GHCR reports the package as private, either make the package public in the
repository's package settings or authenticate first:

```bash
echo "$GITHUB_TOKEN" | docker login ghcr.io -u <github-user> --password-stdin
```

Open `http://localhost:3000`. The first account you create is the instance
owner. After that, set `NEXT_PUBLIC_DISABLE_SIGNUP=true` in `.env` and run
`docker compose up -d --force-recreate` to close registration.

## What Compose starts

| Service | Image | Purpose |
| --- | --- | --- |
| `newcal` | `ghcr.io/ivancarlosti/newcal:<version>` | Web app, tRPC API, booking pages, migrations and App Store sync. |
| `db` | `postgres:17-alpine` | Persistent database (`newcal-db` volume). |
| `redis` | `redis:7-alpine` | Cache used for rate limits and booking locks (`newcal-redis` volume). |
| `newcal-api` | same New Cal image | Newest Platform API v2 (NestJS), port `3004`. |
| `mailpit` | `axllent/mailpit` | Optional (`--profile mail`) local SMTP catcher. |
| `studio` | same New Cal image | Optional (`--profile studio`) Prisma Studio on `127.0.0.1:5555`. |

The app container runs this sequence on every boot (`scripts/start.sh`):

1. Rewrites the URL baked into the static bundle to `NEXT_PUBLIC_WEBAPP_URL`,
   so one image works on any domain.
2. Waits for Postgres and applies `prisma migrate deploy`.
3. Syncs the App Store rows with the `NEWCAL_APPS_*` policy.
4. Starts Next.js on port `3000`.

Each step can be disabled:

| Variable | Default | Effect |
| --- | --- | --- |
| `NEWCAL_SKIP_MIGRATIONS` | `0` | Set to `1` when a separate job runs migrations. |
| `NEWCAL_SEED_APPS` | `1` | Set to `0` to leave the App Store rows untouched. |
| `NEWCAL_APPS_MODE` | `core` | Integration policy. See [Integrations](apps.md). |

## Environment

The full annotated list is [`docker/.env.example`](../docker/.env.example).
The values that matter on every deployment:

| Variable | Required | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_WEBAPP_URL` | yes | Exact public origin, no trailing slash. |
| `NEXTAUTH_SECRET` | yes | Signs session cookies. Rotating it logs everyone out. |
| `CALENDSO_ENCRYPTION_KEY` | yes | Encrypts stored integration credentials. Losing it disconnects every app. |
| `POSTGRES_PASSWORD` | yes | Used by the bundled database and the app. |
| `JWT_SECRET` | yes | Signs Platform API v2 access tokens. |
| `API_PORT` | no | Platform API port, default `3004`. |
| `POSTGRES_USER`, `POSTGRES_DB` | no | Default `newcal` / `newcal`. |
| `NEWCAL_PORT` | no | Host port, default `3000`. |
| `NEWCAL_VERSION` | no | Image tag, default `latest`. Pin releases in production. |
| `NEXT_PUBLIC_DISABLE_SIGNUP` | no | `true` closes public registration. |
| `ADMIN_REQUIRE_2FA_AND_STRONG_PASSWORD` | no | `false` by default for self-hosting. |
| `EMAIL_SERVER_*`, `EMAIL_FROM` | no | Without SMTP, bookings work but confirmation e-mails are skipped. |
| `DAILY_API_KEY` | no | Cal Video rooms. Without it, use another location or in-person. |
| `GOOGLE_API_CREDENTIALS` | no | Google Calendar / Meet / Google login. |
| `MS_GRAPH_CLIENT_ID`, `MS_GRAPH_CLIENT_SECRET` | no | Microsoft 365 / Teams. |
| `ZOOM_CLIENT_ID`, `ZOOM_CLIENT_SECRET` | no | Zoom. |
| `STRIPE_*`, `PAYPAL_*` | no | Paid event types. |

`NEXT_PUBLIC_*` values are compiled into the browser bundle. The image is built
with the New Cal name; the only `NEXT_PUBLIC_*` value that is rewritten at
runtime is the public URL, which keeps the image portable. Changing branding
needs a rebuild.

## Updating

```bash
cd docker
docker compose pull
docker compose up -d
```

Migrations run automatically. To pin a release:

```dotenv
NEWCAL_VERSION=1.2.3
```

then `docker compose pull && docker compose up -d`. To roll back, set the previous
tag. Database migrations are forward-only; take a backup before a major update.

## Backups

Everything persistent is in two places:

- `newcal-db` volume: the whole database.
- `newcal-redis` volume: cache only; safe to lose.

A logical backup is the most portable:

```bash
docker compose exec -T db pg_dump -U newcal newcal > newcal-$(date +%F).sql
```

Restore into a fresh stack:

```bash
docker compose up -d db
cat newcal-2026-01-01.sql | docker compose exec -T db psql -U newcal -d newcal
```

The App Store policy is stored in the database but is re-applied from `.env` on
every boot, so a restore followed by a restart converges to the configured set.

## HTTPS and reverse proxies

Terminate TLS in front of the stack (Caddy, Traefik, nginx, Cloudflare Tunnel).
Point the proxy at `127.0.0.1:3000` (or `NEWCAL_PORT`) and set:

```dotenv
NEXT_PUBLIC_WEBAPP_URL=https://cal.example.com
ALLOWED_HOSTNAMES='"cal.example.com"'
```

The app trusts `X-Forwarded-*` headers from the proxy. Do not publish the app
port directly to the internet when the proxy is in front.

## Building the image yourself

The same Dockerfile the release pipeline uses:

```bash
docker build \
  --build-arg VERSION=1.2.3 \
  --build-arg COMMIT=$(git rev-parse HEAD) \
  -t ghcr.io/ivancarlosti/newcal:local .
```

Use it with Compose by setting `NEWCAL_IMAGE=ghcr.io/ivancarlosti/newcal` and
`NEWCAL_VERSION=local`.

## Notes and limits

- The image ships the web application, the tRPC API and the newest Platform API
  v2 (`apps/api/v2`, NestJS). Compose starts the API as `newcal-api` on
  `API_PORT` (default `3004`); the old API proxy and older API versions are gone.
  Platform API docs are served at `/docs`.
- One replica per deployment. Sessions, rate limits and the App Store sync are
  designed for a single web process; Redis is already wired if you later split
  the cache out.
- The container runs as root (the upstream Cal.diy image does too). Put it in a
  dedicated network and keep the database port unpublished.
- Prisma Studio is bound to `127.0.0.1` and only starts with the `studio`
  profile.
