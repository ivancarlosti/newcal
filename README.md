<p align="center">
  <img src="apps/web/public/cal-com-icon.svg" width="72" alt="New Cal" />
</p>

<h1 align="center">New Cal</h1>

<p align="center">
  Self-hosted scheduling infrastructure with optional integrations.<br />
  A rebranded, Docker-first distribution of the MIT-licensed
  <a href="https://github.com/calcom/cal.diy">Cal.diy</a> community edition.
</p>

<!-- buttons -->
<!-- endbuttons -->

## Why New Cal

Cal.diy is a complete scheduling platform, but a self-hosted instance rarely
needs the entire App Store. New Cal keeps the booking engine and lets the Docker
environment decide which integrations exist:

```dotenv
# docker/.env
NEWCAL_APPS_MODE=selected
NEWCAL_ENABLED_APPS=google-calendar,google-meet,stripe
```

No Salesforce card, no 20 unused video apps, no analytics pixels. Switch to
`NEWCAL_APPS_MODE=core` for a sensible default set or `all` to get the full
upstream App Store.

## Quick start

The release workflow publishes `ghcr.io/ivancarlosti/newcal`; the Compose stack
pulls that image.

```bash
git clone https://github.com/ivancarlosti/newcal.git
cd newcal/docker
cp .env.example .env
# set POSTGRES_PASSWORD, NEXTAUTH_SECRET, CALENDSO_ENCRYPTION_KEY,
# JWT_SECRET and NEXT_PUBLIC_WEBAPP_URL
docker compose up -d
```

Open `http://localhost:3000`, create the first account, then close registration
with `NEXT_PUBLIC_DISABLE_SIGNUP=true`.

Full instructions: [docs/docker.md](docs/docker.md). Integration policy:
[docs/apps.md](docs/apps.md).

## What is included

- Booking pages, event types, availability schedules, buffers and date
  overrides.
- Calendars: Apple, CalDAV, Google, Microsoft 365, ICS feeds.
- Video: Cal Video (Daily), Google Meet, Microsoft Teams, Zoom, Jitsi, and more
  when enabled.
- Payments: Stripe and PayPal.
- Rescheduling, cancellation, e-mail notifications, embeds and the tRPC API.
- Postgres migrations and an App Store sync that runs at container start.

The newest Platform API v2 (`apps/api/v2`, NestJS) ships in the same image and is
started as the `newcal-api` Compose service on port `3004`. The legacy API proxy
and old API versions are not part of New Cal.

## Development

```bash
yarn
cp .env.example .env
# DATABASE_URL, NEXTAUTH_SECRET, CALENDSO_ENCRYPTION_KEY
yarn db-setup
yarn dev
```

Upstream setup details still apply; the relevant commands are in
[`package.json`](package.json).

## Releases

Every push to `main` is analysed by the shared semantic-release pipeline, which
tags the next `vX.Y.Z`, builds the multi-arch image with `Dockerfile`, pushes it
to GHCR and attaches the source archive to the GitHub Release. The workflow
files under `.github/` are owned by the shared template and are not modified by
this project.

## Licence

MIT. New Cal is derived from Cal.diy; the upstream copyright notice is kept in
[`LICENSE.cal.diy`](LICENSE.cal.diy). Cal.com and Cal.diy are trademarks of
Cal.com, Inc. New Cal is not affiliated with Cal.com, Inc.

<!-- footer -->
