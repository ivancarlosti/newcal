# Security

Report vulnerabilities privately through GitHub's
[security advisories](https://github.com/ivancarlosti/newcal/security/advisories/new)
for this repository. Do not open a public issue for an unfixed vulnerability.

New Cal is derived from [Cal.diy](https://github.com/calcom/cal.diy). A problem
that also affects upstream should be reported to the upstream maintainers as
well, but please tell us first so the Docker image can be rebuilt with a fix.

## Scope

This project is a self-hosted scheduling application. The operator is
responsible for the host, TLS termination, database backups and secret
management. Issues in third-party integrations (Google, Microsoft, Zoom,
Stripe, Daily, etc.) belong to those vendors.

## Out of scope

- Clickjacking on pages with no sensitive actions.
- Unauthenticated logout/login CSRF.
- Attacks requiring MITM or physical access to a user's device.
- Denial of service against a single self-hosted instance.
- Content spoofing without an HTML/CSS injection vector.
- Missing DNSSEC, CAA or CSP headers.
- Missing `Secure`/`HttpOnly` flags on non-sensitive cookies.
- Dead links.

## What helps

Include the version (`docker/.env`'s `NEWCAL_VERSION` or the image digest), the
affected route, reproduction steps and whether the instance used the default
App Store policy. Please do not include real user data or live credentials.
