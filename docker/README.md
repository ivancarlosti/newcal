# New Cal Compose stack

```bash
cp .env.example .env
# set POSTGRES_PASSWORD, NEXTAUTH_SECRET, CALENDSO_ENCRYPTION_KEY,
# JWT_SECRET and NEXT_PUBLIC_WEBAPP_URL
docker compose up -d
```

The stack pulls `ghcr.io/ivancarlosti/newcal` (built by the release workflow),
Postgres, Redis and starts both the web app and the newest Platform API v2. Integrations are opt-in through `NEWCAL_APPS_MODE`,
`NEWCAL_ENABLED_APPS` and `NEWCAL_DISABLED_APPS` — see
[`../docs/apps.md`](../docs/apps.md).

Full reference: [`../docs/docker.md`](../docs/docker.md).
