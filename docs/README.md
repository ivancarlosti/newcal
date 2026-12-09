# New Cal documentation

New Cal is a self-hosted scheduling platform built from the MIT-licensed
[Cal.diy](https://github.com/calcom/cal.diy) community edition, rebranded and
packaged for Docker. It keeps the booking engine, event types, availability,
calendars and payments, and makes every optional integration opt-in through the
Docker environment.

## Start here

| Guide | What it covers |
| --- | --- |
| [Docker](docker.md) | Pull the release image, run `docker compose`, configure TLS, back up and update. |
| [Integrations](apps.md) | Choose which apps exist with `NEWCAL_APPS_MODE`, `NEWCAL_ENABLED_APPS` and `NEWCAL_DISABLED_APPS`. |
| [Screenshots](screenshots.md) | The main screens in light and dark themes, captured from a running instance with demo data. |
| [Upstream](upstream.md) | Which Cal.diy commit New Cal is based on, licence and how updates are handled. |
| [Upstream PR review](upstream-prs.md) | How every Cal.diy pull request was triaged and which fixes were adopted. |

## The short version

```bash
cd docker
cp .env.example .env
# set POSTGRES_PASSWORD, NEXTAUTH_SECRET, CALENDSO_ENCRYPTION_KEY and
# NEXT_PUBLIC_WEBAPP_URL
docker compose up -d
```

Then open `http://localhost:3000`, create the first account and disable public
sign-up in `docker/.env` (`NEXT_PUBLIC_DISABLE_SIGNUP=true`).

## Repository layout

| Path | Purpose |
| --- | --- |
| `apps/web` | Next.js scheduling application (booking pages, dashboard, tRPC API). |
| `apps/api/v2` | Newest Platform API (NestJS), exposed by the `newcal-api` service. |
| `packages/prisma` | Database schema and migrations. |
| `packages/app-store` | Integration adapters and the policy that decides which ones are active. |
| `docker/` | Compose stack and the documented environment file. |
| `scripts/start.sh` | Container entrypoint: rewrite URL, migrate, sync App Store, start Next.js. |
| `Dockerfile` | The image built and published by the release workflow. |

The shared release pipeline lives in `.github/` and is intentionally unchanged.
It builds `Dockerfile`, pushes `ghcr.io/ivancarlosti/newcal` and attaches the
source archive to the GitHub Release; `docker/docker-compose.yml` consumes that
image.
