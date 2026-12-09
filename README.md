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
[![Stars](https://img.shields.io/github/stars/ivancarlosti/newcal?label=⭐%20Stars&color=gold&style=flat)](https://github.com/ivancarlosti/newcal/stargazers)
[![Watchers](https://img.shields.io/github/watchers/ivancarlosti/newcal?label=Watchers&style=flat&color=red)](https://github.com/sponsors/ivancarlosti)
[![Forks](https://img.shields.io/github/forks/ivancarlosti/newcal?label=Forks&style=flat&color=ff69b4)](https://github.com/sponsors/ivancarlosti)
[![Downloads](https://img.shields.io/github/downloads/ivancarlosti/newcal/total?label=Downloads&color=success)](https://github.com/ivancarlosti/newcal/releases)
[![GitHub commit activity](https://img.shields.io/github/commit-activity/m/ivancarlosti/newcal?label=Activity)](https://github.com/ivancarlosti/newcal/pulse)
[![GitHub Issues](https://img.shields.io/github/issues/ivancarlosti/newcal?label=Issues&color=orange)](https://github.com/ivancarlosti/newcal/issues)  
[![License](https://img.shields.io/github/license/ivancarlosti/newcal?label=License)](LICENSE)
[![GitHub last commit](https://img.shields.io/github/last-commit/ivancarlosti/newcal?label=Last%20Commit)](https://github.com/ivancarlosti/newcal/commits)
[![Security](https://img.shields.io/badge/Security-View%20Here-purple)](https://github.com/ivancarlosti/newcal/security)
[![Code of Conduct](https://img.shields.io/badge/Code%20of%20Conduct-2.1-4baaaa)](https://github.com/ivancarlosti/newcal?tab=coc-ov-file)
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
- Video: Google Meet, Microsoft Teams, Zoom, and more when enabled.
- Payments: Stripe and PayPal.
- Rescheduling, cancellation, e-mail notifications, embeds and the tRPC API.
- Postgres migrations and an App Store sync that runs at container start.

The newest Platform API v2 (`apps/api/v2`, NestJS) ships in the same image and is
started as the `newcal-api` Compose service on port `3004`. The legacy API proxy
and old API versions are not part of New Cal.

## Screenshots

Real captures from a running New Cal instance with the demo seed data. The app
supports both themes, so each main screen has a light and a dark variant.

### Event types

| Light | Dark |
| --- | --- |
| ![Event types in the light theme](docs/screenshots/light-event-types.png) | ![Event types in the dark theme](docs/screenshots/dark-event-types.png) |

### Bookings

| Light | Dark |
| --- | --- |
| ![Bookings in the light theme](docs/screenshots/light-bookings.png) | ![Bookings in the dark theme](docs/screenshots/dark-bookings.png) |

### Availability

| Light | Dark |
| --- | --- |
| ![Availability in the light theme](docs/screenshots/light-availability.png) | ![Availability in the dark theme](docs/screenshots/dark-availability.png) |

### App store

| Light | Dark |
| --- | --- |
| ![App store in the light theme](docs/screenshots/light-apps.png) | ![App store in the dark theme](docs/screenshots/dark-apps.png) |

### Public booking page

| Light | Dark |
| --- | --- |
| ![Public booking page in the light theme](docs/screenshots/light-booking-page.png) | ![Public booking page in the dark theme](docs/screenshots/dark-booking-page.png) |

See [docs/screenshots.md](docs/screenshots.md) for how the captures are produced
and what data they use.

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
---

## 🧑‍💻 Consulting and technical support
* For personal support and queries, please submit a new issue to have it addressed.
* For commercial related questions, please [**contact me**][ivancarlos] for consulting costs.

[cc]: https://docs.github.com/en/communities/setting-up-your-project-for-healthy-contributions/adding-a-code-of-conduct-to-your-project
[contributing]: https://docs.github.com/en/articles/setting-guidelines-for-repository-contributors
[security]: https://docs.github.com/en/code-security/getting-started/adding-a-security-policy-to-your-repository
[support]: https://docs.github.com/en/articles/adding-support-resources-to-your-project
[it]: https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/configuring-issue-templates-for-your-repository#configuring-the-template-chooser
[prt]: https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/creating-a-pull-request-template-for-your-repository
[funding]: https://docs.github.com/en/articles/displaying-a-sponsor-button-in-your-repository
[ivancarlos]: https://ivancarlos.me
