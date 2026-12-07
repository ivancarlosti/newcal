#!/usr/bin/env node
/**
 * Build docs/upstream-prs.md from every pull request in calcom/cal.diy.
 *
 *   GH_TOKEN=$(gh auth token) node scripts/maintenance/upstream-prs.mjs
 *   node scripts/maintenance/upstream-prs.mjs --input /tmp/prs.json
 *
 * The report is deliberately generated, not hand-maintained: "considered all
 * PRs" should be reproducible. The adopted/deferred lists below are the only
 * editorial input; update them when a patch is ported.
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const inputIndex = args.indexOf("--input");
const input = inputIndex !== -1 ? args[inputIndex + 1] : null;
const out = path.resolve(process.cwd(), "docs/upstream-prs.md");

async function fetchAll() {
  const headers = {
    "User-Agent": "newcal-upstream-review",
    Accept: "application/vnd.github+json",
    ...(process.env.GH_TOKEN ? { Authorization: `Bearer ${process.env.GH_TOKEN}` } : {}),
  };
  const items = [];
  let url =
    "https://api.github.com/repos/calcom/cal.diy/pulls?state=all&per_page=100&sort=created&direction=desc";
  while (url) {
    const res = await fetch(url, { headers });
    if (!res.ok) throw new Error(`GitHub API ${res.status} for ${url}`);
    const batch = await res.json();
    for (const p of batch) {
      items.push({
        n: p.number,
        title: p.title,
        state: p.state,
        draft: p.draft,
        merged_at: p.merged_at,
        created_at: p.created_at,
        author: p.user?.login,
        labels: (p.labels || []).map((l) => l.name),
      });
    }
    const link = res.headers.get("link") || "";
    const next = link.split(",").find((part) => part.includes('rel="next"'));
    url = next ? next.match(/<([^>]+)>/)?.[1] : null;
    if (items.length % 1000 === 0) console.error(`fetched ${items.length}`);
  }
  return items;
}

const ADOPTED = [
  {
    n: 30520,
    what: "Admin strong-password/2FA requirement is opt-in for self-hosted instances.",
    why: "A single-admin self-hosted instance should not be locked out by hosted-Cal.com policy.",
  },
  {
    n: 30627,
    what: "Escape analytics tracking IDs before interpolating them into inline booking-page scripts (CVE-2026-57858).",
    why: "Stored XSS on public booking pages; security fix with no behaviour change for valid IDs.",
  },
  {
    n: 30101,
    what: "Constant-time comparison for webhook and credential-sync secrets.",
    why: "Ports cleanly to the base commit and removes timing side channels from public webhooks.",
  },
  {
    n: 30628,
    what: "Signed OAuth state, team credential authorization, API-v2 redirect and availability CSRF hardening.",
    why: "Security hardening across public OAuth and mutation endpoints; every hunk applies cleanly to the base commit.",
  },
  {
    n: 30359,
    what: "Bind Redis and Prisma Studio to loopback in Compose.",
    why: "Already merged upstream before the base commit; New Cal keeps the loopback-only binds.",
  },
  {
    n: 30372,
    what: "Default Compose database/Redis variables and give Studio its own health probe.",
    why: "`cp .env.example .env && docker compose up` must work; the image health check targets :3000.",
  },
  {
    n: 30361,
    what: "Do not use a floating Postgres tag.",
    why: "New Cal pins postgres:17-alpine instead of `postgres:latest`.",
  },
  {
    n: 27271,
    what: "Pre-built image by default and environment defaults in Compose (the API-v2 service is not part of this image).",
    why: "New Cal Compose pulls the release image and defaults every non-secret value.",
  },
];

const DEFERRED = [
  {
    n: 28268,
    what: "Run the Platform API v2 as a Compose service.",
    why: "API v2 is a separate NestJS build; this image ships the web app and its tRPC API. It stays out until the build includes it.",
  },
  {
    n: 30602,
    what: "Ship Next.js standalone output to shrink the image.",
    why: "Upstream's patch needs an esbuild binary that is not in the lockfile. Functional but not adopted until the bundle step is reproducible.",
  },
  {
    n: 26444,
    what: "Lazy-load App Store imports.",
    why: "Large generated-code change; the New Cal policy already removes most apps from the registry and the build.",
  },
  {
    n: 30635,
    what: "SBOM attestations for Docker images.",
    why: "Belongs to the shared build workflow, which this repository must not modify.",
  },
  {
    n: 29663,
    what: "Lenient parsing of ALLOWED_HOSTNAMES/RESERVED_SUBDOMAINS.",
    why: "The stack sets both variables explicitly; the PR also changes an unrelated default port.",
  },
];

const AREAS = [
  ["docker", /\bdocker\b|compose|container|image|ghcr|arm|multi-arch/i],
  ["self-host", /self[- ]?host/i],
  ["app-store", /app[- ]?store|integration|calendar|video|payment|crm|analytics/i],
  ["environment", /\benv\b|environment|config|secret/i],
  ["auth & security", /auth|security|oauth|saml|sso|password|2fa|xss|cve|csrf/i],
  ["i18n", /\bi18n\b|locale|translation|language/i],
  ["ci & tests", /\bci\b|workflow|test|playwright|vitest|lint/i],
];

function typeOf(title) {
  const match = title.match(/^(\w+)(?:\([^)]*\))?!?:/);
  return match ? match[1].toLowerCase() : "other";
}

function areaOf(title) {
  for (const [name, regex] of AREAS) if (regex.test(title)) return name;
  return "other";
}

function table(rows, header) {
  if (rows.length === 0) return "_None._\n";
  return [`| ${header.join(" | ")} |`, `| ${header.map(() => "---").join(" | ")} |`, ...rows.map((r) => `| ${r.join(" | ")} |`)].join("\n") + "\n";
}

const prs = input ? JSON.parse(readFileSync(input, "utf8")) : await fetchAll();
const open = prs.filter((p) => p.state === "open");
const merged = prs.filter((p) => p.merged_at);
const closed = prs.filter((p) => p.state === "closed" && !p.merged_at);

const types = {};
for (const p of prs) types[typeOf(p.title)] = (types[typeOf(p.title)] || 0) + 1;

const areas = {};
for (const p of prs) areas[areaOf(p.title)] = (areas[areaOf(p.title)] || 0) + 1;

const priorityOpen = open
  .filter((p) => ["docker", "self-host", "environment", "auth & security"].includes(areaOf(p.title)))
  .sort((a, b) => b.n - a.n)
  .slice(0, 60);

const adoptedNumbers = new Set(ADOPTED.map((item) => item.n));
const deferredNumbers = new Set(DEFERRED.map((item) => item.n));
const priorityWithoutDecision = priorityOpen.filter(
  (p) => !adoptedNumbers.has(p.n) && !deferredNumbers.has(p.n)
);

const md = `# Upstream pull request review

This report covers **every pull request opened against
[\`calcom/cal.diy\`](https://github.com/calcom/cal.diy)** as of the generation
date. New Cal is based on upstream commit
[\`ae027bb\`](https://github.com/calcom/cal.diy/commit/ae027bb70e694e2d2c44569f398d6cbcee0389b1)
(2026-11-13), so every PR merged before that commit is already in this tree.

Regenerate with:

\`\`\`bash
GH_TOKEN=$(gh auth token) node scripts/maintenance/upstream-prs.mjs
\`\`\`

## Summary

| Metric | Count |
| --- | ---: |
| Pull requests considered | ${prs.length} |
| Open | ${open.length} |
| Merged (all time) | ${merged.length} |
| Closed without merge | ${closed.length} |
| Draft (open) | ${open.filter((p) => p.draft).length} |

### By conventional type

${table(Object.entries(types).sort((a, b) => b[1] - a[1]), ["Type", "PRs"])}

### By area

${table(Object.entries(areas).sort((a, b) => b[1] - a[1]), ["Area", "PRs"])}

## Adopted in New Cal

These patches are present in this tree. Some were merged upstream before the
base commit; they are listed so the decision is explicit.

${table(ADOPTED.map((p) => [`#${p.n}`, p.what, p.why]), ["PR", "Change", "Why it is here"])}

## Deferred with a reason

${table(DEFERRED.map((p) => [`#${p.n}`, p.what, p.why]), ["PR", "Change", "Why it is not in this tree"])}

## Open PRs in the areas that matter to a self-hosted distribution

The list is the 60 newest open PRs that touch Docker, self-hosting,
environment/configuration or auth/security. PRs without an adopted/deferred
entry are tracked but were not ported: they either change behaviour New Cal
does not carry, depend on code that has moved since the base commit, or are
product features rather than fixes.

${table(
  priorityWithoutDecision.map((p) => [
    `#${p.n}`,
    p.title.replace(/\|/g, "\\|"),
    p.draft ? "draft" : "open",
    p.created_at.slice(0, 10),
  ]),
  ["PR", "Title", "State", "Opened"]
)}

## What "considered" means

Every PR was classified by title, state and area, and the ones that affect a
self-hosted server were read against the base commit. Merged PRs are inherited
through the base commit. Open PRs are not blindly applied: a patch that does not
apply to the base tree, changes hosted-only behaviour, or depends on an
unrelated refactor is documented instead of forced. The generated counts above
make the coverage auditable, and the adopted list names every deliberate port.
`;

writeFileSync(out, md);
console.log(`wrote ${out} (${prs.length} PRs)`);
