# Upstream lineage and licence

New Cal is a distribution of the MIT-licensed community edition of Cal.com,
published as [Cal.diy](https://github.com/calcom/cal.diy). It is not affiliated
with or endorsed by Cal.com, Inc.

| Item | Value |
| --- | --- |
| Upstream repository | `https://github.com/calcom/cal.diy` |
| Base commit | [`ae027bb70e694e2d2c44569f398d6cbcee0389b1`](https://github.com/calcom/cal.diy/commit/ae027bb70e694e2d2c44569f398d6cbcee0389b1) (2026-11-13) |
| Upstream release at fork point | 6.2.0 |
| Base licence | MIT — see [`LICENSE.cal.diy`](../LICENSE.cal.diy) |
| New Cal licence | MIT — see [`LICENSE`](../LICENSE) |

The upstream copyright notice is kept verbatim in `LICENSE.cal.diy`, as MIT
requires. New Cal's own changes remain under the same MIT terms. "Cal.com",
"Cal.diy" and the Cal logo are trademarks of Cal.com, Inc.; New Cal uses its own
name and logo and does not claim affiliation.

## What was changed

- **Branding.** `APP_NAME`/`COMPANY_NAME` default to New Cal, the logo assets,
  e-mail logo, login heading, embed label and metadata publishers were renamed.
  The product name is still overridable through `NEXT_PUBLIC_APP_NAME` and
  `NEXT_PUBLIC_COMPANY_NAME`.
- **Optional integrations.** A policy (`packages/app-store/appPolicy.ts`)
  filters seeding, the App Store registry and app detail pages. See
  [Integrations](apps.md).
- **Packaging.** A root `Dockerfile`, a Compose stack (`docker/`) and a boot
  entrypoint that applies migrations and the App Store policy. Server-side calls
  to the app's own assets (default logos, e-mail verification) use the loopback
  listener instead of the public origin, which is not reachable from inside a
  container behind a domain.
- **Removed product surfaces.** Vercel hosting/deployment integration (Edge
  Config, domain manager, promotion webhook, BotID), Trigger.dev (all background
  work now runs in-process), the Retell AI App Store app and its SDKs, the
  Cal.com QA account variables, and Organizations (settings, onboarding,
  signup/invite flows and domain rewrites) are gone.
- **Newest Platform API.** `apps/api/v2` (NestJS) is built into the image and
  started by Compose; the legacy `apps/api` proxy was deleted.
- **Selected upstream fixes.** Security, self-hosting and Docker fixes from
  open pull requests that still apply to the base commit were ported. The
  review and the reasons are in [Upstream PR review](upstream-prs.md).

The shared `.github/` release pipeline was not modified. It expects a root
`Dockerfile` with `VERSION`/`COMMIT` build arguments and version markers in
`package.json`/`manifest.json`, which this tree provides.

## Updating from upstream

Upstream changes arrive as normal Git commits. Keep New Cal's diff small and
isolated so an update is a merge, not a rewrite:

1. Add `calcom/cal.diy` as a remote and fetch it.
2. Merge the desired upstream commit/tag.
3. Resolve conflicts in the files New Cal touched (listed by
   `git diff --name-only <base>..HEAD`).
4. Re-run the image build and the App Store policy tests.
5. Bump the base commit in this document.

Do not squash upstream history into one commit if you plan to update again: a
real merge base lets Git do the work.

## Why a distribution instead of a fork of the whole history

The repository is a working tree pinned to the upstream commit, not a GitHub
fork, because the goal is a maintained product with its own release pipeline.
The full source is present, so `git diff` against upstream remains meaningful
and a future merge is straightforward.
