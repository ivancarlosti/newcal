# Upstream pull request review

This report covers **every pull request opened against
[`calcom/cal.diy`](https://github.com/calcom/cal.diy)** as of the generation
date. New Cal is based on upstream commit
[`ae027bb`](https://github.com/calcom/cal.diy/commit/ae027bb70e694e2d2c44569f398d6cbcee0389b1)
(2026-11-13), so every PR merged before that commit is already in this tree.

Regenerate with:

```bash
GH_TOKEN=$(gh auth token) node scripts/maintenance/upstream-prs.mjs
```

## Summary

| Metric | Count |
| --- | ---: |
| Pull requests considered | 19971 |
| Open | 491 |
| Merged (all time) | 13126 |
| Closed without merge | 6354 |
| Draft (open) | 112 |

### By conventional type

| Type | PRs |
| --- | --- |
| fix | 7205 |
| other | 4798 |
| feat | 3739 |
| chore | 2006 |
| refactor | 807 |
| perf | 492 |
| test | 269 |
| docs | 246 |
| revert | 94 |
| hotfix | 86 |
| ci | 42 |
| cleanup | 32 |
| wip | 22 |
| style | 19 |
| feature | 15 |
| build | 13 |
| bugfix | 8 |
| bug | 8 |
| rfc | 6 |
| embed | 5 |
| draft | 5 |
| fixes | 4 |
| experiment | 3 |
| improvement | 3 |
| nit | 3 |
| a11y | 2 |
| app | 2 |
| settings | 2 |
| paymentpage | 2 |
| suggestion | 2 |
| debug | 1 |
| geminicli | 1 |
| pref | 1 |
| d | 1 |
| bookings | 1 |
| added | 1 |
| improve | 1 |
| chor | 1 |
| tet | 1 |
| tests | 1 |
| improvements | 1 |
| issue | 1 |
| csp | 1 |
| techdebt | 1 |
| readme | 1 |
| component | 1 |
| appstore | 1 |
| add | 1 |
| mobile | 1 |
| v2 | 1 |
| poc | 1 |
| enhancement | 1 |
| hubspot | 1 |
| dx | 1 |
| apps | 1 |
| availability | 1 |
| i18n | 1 |
| ux | 1 |
| fixed | 1 |
| dep | 1 |
| dependencies | 1 |


### By area

| Area | PRs |
| --- | --- |
| other | 14476 |
| app-store | 1635 |
| i18n | 1364 |
| ci & tests | 1269 |
| auth & security | 631 |
| environment | 324 |
| docker | 221 |
| self-host | 51 |


## Adopted in New Cal

These patches are present in this tree. Some were merged upstream before the
base commit; they are listed so the decision is explicit.

| PR | Change | Why it is here |
| --- | --- | --- |
| #30520 | Admin strong-password/2FA requirement is opt-in for self-hosted instances. | A single-admin self-hosted instance should not be locked out by hosted-Cal.com policy. |
| #30627 | Escape analytics tracking IDs before interpolating them into inline booking-page scripts (CVE-2026-57858). | Stored XSS on public booking pages; security fix with no behaviour change for valid IDs. |
| #30101 | Constant-time comparison for webhook and credential-sync secrets. | Ports cleanly to the base commit and removes timing side channels from public webhooks. |
| #30628 | Signed OAuth state, team credential authorization, API-v2 redirect and availability CSRF hardening. | Security hardening across public OAuth and mutation endpoints; every hunk applies cleanly to the base commit. |
| #30359 | Bind Redis and Prisma Studio to loopback in Compose. | Already merged upstream before the base commit; New Cal keeps the loopback-only binds. |
| #30372 | Default Compose database/Redis variables and give Studio its own health probe. | `cp .env.example .env && docker compose up` must work; the image health check targets :3000. |
| #30361 | Do not use a floating Postgres tag. | New Cal pins postgres:17-alpine instead of `postgres:latest`. |
| #27271 | Pre-built image by default and environment defaults in Compose (the API-v2 service is not part of this image). | New Cal Compose pulls the release image and defaults every non-secret value. |


## Deferred with a reason

| PR | Change | Why it is not in this tree |
| --- | --- | --- |
| #28268 | Run the Platform API v2 as a Compose service. | API v2 is a separate NestJS build; this image ships the web app and its tRPC API. It stays out until the build includes it. |
| #30602 | Ship Next.js standalone output to shrink the image. | Upstream's patch needs an esbuild binary that is not in the lockfile. Functional but not adopted until the bundle step is reproducible. |
| #26444 | Lazy-load App Store imports. | Large generated-code change; the New Cal policy already removes most apps from the registry and the build. |
| #30635 | SBOM attestations for Docker images. | Belongs to the shared build workflow, which this repository must not modify. |
| #29663 | Lenient parsing of ALLOWED_HOSTNAMES/RESERVED_SUBDOMAINS. | The stack sets both variables explicitly; the PR also changes an unrelated default port. |


## Open PRs in the areas that matter to a self-hosted distribution

The list is the 60 newest open PRs that touch Docker, self-hosting,
environment/configuration or auth/security. PRs without an adopted/deferred
entry are tracked but were not ported: they either change behaviour New Cal
does not carry, depend on code that has moved since the base commit, or are
product features rather than fixes.

| PR | Title | State | Opened |
| --- | --- | --- | --- |
| #30675 | chore(deps): bump cross-spawn to 6.0.10 and 7.1.2 (CVE-2026-137199) | open | 2026-12-05 |
| #30660 | fix(seo): point og:image at the og route, not the disabled /_next/image optimizer | open | 2026-12-01 |
| #30658 | chore: remove unused Stripe billing env vars from .env.example and tu… | open | 2026-12-01 |
| #30647 | fix(trpc): allow account deletion with valid legacy passwords | open | 2026-11-27 |
| #30646 | fix(me): allow account deletion with valid legacy passwords | open | 2026-11-27 |
| #30637 | fix(api-v2): pin HS256 when verifying third-party OAuth access tokens | open | 2026-11-26 |
| #30616 | fix(ui): associate InputField label with custom id (#30390) | open | 2026-11-21 |
| #30559 | fix(paypal): convert OAuth expires_in from seconds to milliseconds | open | 2026-11-11 |
| #30544 | fix(auth): let SSO users with 2FA finish login after the identity provider step | draft | 2026-11-09 |
| #30525 | fix: corrigir configuracao da Vercel | open | 2026-11-08 |
| #30504 | fix: state the full admin password rule in the inactive admin banner | open | 2026-11-04 |
| #30502 | chore: remove unused Stripe billing env vars | open | 2026-11-03 |
| #30501 | chore: remove unused Stripe billing env vars | open | 2026-11-03 |
| #30500 | chore: remove unused Stripe billing env vars | open | 2026-11-03 |
| #30495 | chore: remove unused support chat env vars from .env.example | open | 2026-11-02 |
| #30491 | chore: remove Twilio page and unused Twilio env vars | open | 2026-11-02 |
| #30490 | chore: remove unused support chat env vars from .env.example | open | 2026-11-02 |
| #30482 | fix(deps): bump nodemailer to 10.1.4 for security advisories | draft | 2026-11-01 |
| #30481 | fix(deps): bump glob to 14.0.2 in apps/web for security advisories | draft | 2026-11-01 |
| #30476 | fix: refresh inactive admin role after password and 2FA updates | open | 2026-11-01 |
| #30474 | fix(deps): bump faker to 10 and @hono/node-server to 2 for security advisories | draft | 2026-10-30 |
| #30473 | fix(deps): bump build, test and API dependencies for security advisories | draft | 2026-10-30 |
| #30472 | fix(deps): bump sharp to 0.35.5 for security advisories | draft | 2026-10-30 |
| #30471 | fix(deps): bump 5 web dependencies for security advisories | open | 2026-10-30 |
| #30467 | fix(deps): bump 20 pinned resolutions for security advisories | open | 2026-10-30 |
| #30458 | feat: Add configurable booking disclosures near submission CTA | open | 2026-10-30 |
| #30452 | fix: associate bio label with textarea | open | 2026-10-29 |
| #30436 | fix(lib): pass numeric image sizes to Satori in OG image renderer | open | 2026-10-28 |
| #30404 | fix: a11y: InputField label isn't associated when an `id` prop is passed. Sign-up password is announced as "13 bullet" | open | 2026-10-25 |
| #30396 | fix(docker): move images to Node.js 24 LTS | draft | 2026-10-24 |
| #30393 | fix(ui): keep form labels associated when callers pass an id (#30390, #30391) | open | 2026-10-24 |
| #30371 | fix(auth): support space-delimited OAuth2 scopes in authorize view | open | 2026-10-21 |
| #30370 | feat(booking-assistant): add config, slot request schema and deterministic slot filtering | open | 2026-10-21 |
| #30358 | fix(oauth): support space-separated scopes in authorization page | open | 2026-10-19 |
| #30352 | fix(docker): restrict studio to localhost and enforce redis auth | open | 2026-10-16 |
| #30314 | fix(embed-react): apply config changes after initial mount | open | 2026-10-07 |
| #30282 | fix(security): verify team membership for wrong assignment reports | open | 2026-09-30 |
| #30253 | fix(security): replace allow-all PermissionCheckService stubs with real membership checks | open | 2026-09-28 |
| #30243 | fix(security): redact standard OAuth access_token and refresh_token in redactSensitiveData (#30234) | open | 2026-09-26 |
| #30241 | fix: use constant-time comparison for webhooks and secrets (#30100) | open | 2026-09-26 |
| #30235 | fix(security): redact standard OAuth access_token and refresh_token in redactSensitiveData | open | 2026-09-25 |
| #30223 | fix(webhook): enforce team admin/owner authorization in webhookProcedure (#29982) | open | 2026-09-22 |
| #30221 | fix(security): use constant-time comparison for secrets (#30100) | draft | 2026-09-21 |
| #30214 | fix(security): use constant-time comparison for secrets (#30100) | draft | 2026-09-21 |
| #30159 | fix(embed-core): support number and boolean values in buildSearchParamsFromConfig | open | 2026-09-13 |
| #30152 | fix: allow CalDAV password updates via existing setup flow | open | 2026-09-13 |
| #29749 | fix(auth): prevent concurrent initial setup from creating multiple  | open | 2026-07-10 |
| #29737 | fix(security): fail closed on cron routes when CRON_SECRET is unset | open | 2026-07-07 |
| #29736 | fix(auth): use exact timestamp for api key expiry check | open | 2026-07-07 |
| #29681 | fix(conferencing): prevent oauth callback open redirect | open | 2026-06-30 |
| #29676 | fix(api/swagger): send Authorization header from Swagger UI | open | 2026-06-29 |
| #29672 | fix(security): fail closed on cron routes when CRON_SECRET is unset | open | 2026-06-29 |


## What "considered" means

Every PR was classified by title, state and area, and the ones that affect a
self-hosted server were read against the base commit. Merged PRs are inherited
through the base commit. Open PRs are not blindly applied: a patch that does not
apply to the base tree, changes hosted-only behaviour, or depends on an
unrelated refactor is documented instead of forced. The generated counts above
make the coverage auditable, and the adopted list names every deliberate port.
