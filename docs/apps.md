# Integrations are optional

Cal.diy ships around 100 App Store integrations. New Cal seeds and displays
only the ones the Docker environment selects. This is deliberate: an instance
that only needs Google Calendar and Google Meet should not show Salesforce,
HubSpot, n8n, 20 conferencing apps and every analytics pixel in the UI.

The policy is read at boot and every time the App Store is queried, so changing
`docker/.env` only needs a restart — no image rebuild.

The integration adapters stay in the image (so enabling an app later is a
restart, not a new build), but a hidden app is never seeded, never listed, never
installable and its credentials are never read. That is the difference between
"the code exists in the image" and "the instance is connected to it".

> Cal Video (Daily.co), Jitsi and the other integrations in `RETIRED_APPS` are
> retired in New Cal: they are always denied by the app policy, are not seeded
> or listed, and are no longer offered as locations or booking fallbacks.

## Modes

| `NEWCAL_APPS_MODE` | What is active |
| --- | --- |
| `core` (default) | Calendars, video and payments that are useful without a hosted Cal.com account. |
| `selected` | Only the apps listed in `NEWCAL_ENABLED_APPS`. |
| `all` | Every integration except retired apps. |
| `none` | No optional integration at all. Internal booking-page templates still work. |

`NEWCAL_ENABLED_APPS` adds apps to the current mode. `NEWCAL_DISABLED_APPS`
always removes apps. Both are comma/space separated and accept the public slug
or the directory name.

```dotenv
# Add a few apps to the core set
NEWCAL_ENABLED_APPS=google-calendar,google-meet,stripe
NEWCAL_DISABLED_APPS=paypal

# Or start from nothing and pick exactly three
# NEWCAL_APPS_MODE=selected
# NEWCAL_ENABLED_APPS=caldav-calendar,zoom,stripe
```

Restart to apply:

```bash
docker compose up -d --force-recreate
docker compose logs newcal | grep -i "app"
```

The log line `🔒 Disabled N app(s) outside NEWCAL_APPS policy` confirms rows from
an older configuration were switched off. Credentials are not deleted; enabling
an app again restores its connection.

## Core set

These are enabled by `NEWCAL_APPS_MODE=core`:

| Category | Apps |
| --- | --- |
| Calendars | `apple-calendar`, `caldav-calendar`, `google-calendar`, `office365-calendar`, `ics-feed` |
| Video | `google-meet`, `msteams`, `zoom` |
| Payments | `stripe`, `paypal` |

An app is only usable when its own credentials are present. For example,
`google-calendar` appears only after `GOOGLE_API_CREDENTIALS` is set; `zoom`
needs `ZOOM_CLIENT_ID`/`ZOOM_CLIENT_SECRET`. `caldav-calendar`, `ics-feed` and
`apple-calendar` work without a global OAuth client.

## Common recipes

### Minimal: no third-party calendar, no video account

```dotenv
NEWCAL_APPS_MODE=none
```

Users can still create event types with in-person or custom locations,
availability schedules and booking pages.

### Google Calendar + Google Meet + Stripe

```dotenv
NEWCAL_APPS_MODE=selected
NEWCAL_ENABLED_APPS=google-calendar,google-meet,stripe

GOOGLE_API_CREDENTIALS={"web":{"client_id":"...","client_secret":"...","redirect_uris":["https://cal.example.com/api/auth/callback/google"]}}
GOOGLE_LOGIN_ENABLED=true
STRIPE_CLIENT_ID=...
STRIPE_PRIVATE_KEY=...
NEXT_PUBLIC_STRIPE_PUBLIC_KEY=...
STRIPE_WEBHOOK_SECRET=...
PAYMENT_FEE_FIXED=0
PAYMENT_FEE_PERCENTAGE=0
```

### Microsoft 365 + Teams

```dotenv
NEWCAL_APPS_MODE=selected
NEWCAL_ENABLED_APPS=office365-calendar,msteams
MS_GRAPH_CLIENT_ID=...
MS_GRAPH_CLIENT_SECRET=...
```

### Every calendar + Google Meet, no CRM/analytics

```dotenv
NEWCAL_APPS_MODE=selected
NEWCAL_ENABLED_APPS=apple-calendar,caldav-calendar,google-calendar,office365-calendar,ics-feed,google-meet
```

### Full upstream App Store

```dotenv
NEWCAL_APPS_MODE=all
```

This is the old Cal.diy behaviour and the right choice if you want to browse and
install anything that New Cal still ships. Individual apps still need their
credentials to connect; retired apps such as Cal Video stay denied.

## Where the policy is applied

Three layers cooperate:

1. **Seeding** (`scripts/seed-app-store.ts`) skips apps outside the policy and
   disables rows left over from a previous, wider configuration.
2. **Registry** (`packages/app-store/_appRegistry.ts`) filters the App Store and
   installed-apps pages, so hidden apps never reach the UI.
3. **Details** (`getAppWithMetadata`) refuses to resolve a hidden app, so direct
   `/apps/<slug>` URLs return 404 instead of a dead install screen.

Booking-page templates (`basic`, `booking-pages-tag`, etc.) are internal
building blocks and are never removed.

## Adding an app

1. Decide whether it is worth carrying. Each app adds code, static assets and a
   dependency surface.
2. Add its slug to `NEWCAL_ENABLED_APPS` (or use `selected`).
3. Add its credentials to `docker/.env`. The app's `_metadata.ts`/`config.json`
   and the upstream documentation list the required variable names.
4. Restart and check **Apps** in the dashboard.

To add an app that is not in upstream Cal.diy, follow the upstream App Store
contributor guide and regenerate the app-store metadata
(`yarn app-store:build`). New Cal does not modify that mechanism.

## Security notes

- Hiding an app in the UI is not a security boundary for credentials you put in
  `.env`; remove the credentials if you want the app truly unavailable.
- Integration credentials are encrypted with `CALENDSO_ENCRYPTION_KEY`. Back it
  up with the database.
- App configuration values are rendered on public booking pages. New Cal carries
  the upstream fix that escapes analytics tracking IDs before they are
  interpolated into inline scripts (CVE-2026-57858).
