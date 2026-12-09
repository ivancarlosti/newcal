/**
 * New Cal app policy.
 *
 * New Cal seeds every integration it ships, which is a lot of App Store cards
 * (and OAuth buttons) for an instance that only wants a handful. New Cal turns
 * that around: the Docker environment decides which integrations are active.
 *
 *   NEWCAL_APPS_MODE=core       calendars + video + payments that work without
 *                               third-party credentials (default)
 *   NEWCAL_APPS_MODE=selected   only the apps listed in NEWCAL_ENABLED_APPS
 *   NEWCAL_APPS_MODE=all        upstream behaviour (every app is seeded)
 *   NEWCAL_APPS_MODE=none       no optional app at all
 *
 * NEWCAL_ENABLED_APPS adds apps to the current mode and NEWCAL_DISABLED_APPS
 * always removes them. Both accept comma/space/newline separated app slugs or
 * directory names, e.g.
 *
 *   NEWCAL_ENABLED_APPS=google-calendar,zoom,stripe
 *   NEWCAL_DISABLED_APPS=paypal
 *
 * The policy is evaluated at boot while seeding the database and again whenever
 * the App Store is read, so changing the variables in docker/.env only needs a
 * restart (no rebuild).
 */

export const CORE_APPS = [
  // Calendars that work without a hosted Cal.com account.
  "apple-calendar",
  "caldav-calendar",
  "google-calendar",
  "office365-calendar",
  "ics-feed",
  // Conferencing.
  "google-meet",
  "msteams",
  "zoom",
  // Payments.
  "stripe",
  "paypal",
] as const;

/**
 * Apps that New Cal no longer ships. They are always denied, even in
 * `NEWCAL_APPS_MODE=all`, so a regenerated App Store manifest cannot bring
 * them back. Both the public slug and (where it differs) the directory name
 * are listed so older installations are matched too.
 */
export const RETIRED_APPS = [
  // Cal.com's own conferencing app.
  "daily-video",
  "dailyvideo",
  // Analytics / automation.
  "databuddy",
  "dub",
  "fathom",
  "clic",
  "elevenlabs",
  "famulor",
  "fonio-ai",
  "greetmate-ai",
  "intercom",
  "lindy",
  "make",
  "millis-ai",
  "monobot",
  "pipedream",
  "raycast",
  "synthflow",
  "telli",
  "vital-automation",
  "vital",
  "wipe-my-cal",
  "wipemycalother",
  "zapier",
  // Calendars.
  "amie",
  "feishu-calendar",
  "feishucalendar",
  "lark-calendar",
  "larkcalendar",
  "exchange2013-calendar",
  "exchange2013calendar",
  "exchange2016-calendar",
  "exchange2016calendar",
  "cron",
  "vimcal",
  "zohocalendar",
  // Conferencing.
  "eightxeight",
  "campfire",
  "demodesk",
  "dialpad",
  "element-call",
  "horizon-workrooms",
  "huddle01",
  "huddle01video",
  "jelly",
  "jitsi",
  "jitsivideo",
  "lyra",
  "mirotalk",
  "nextcloudtalk",
  "ping",
  "riverside",
  "roam",
  "salesroom",
  "shimmervideo",
  "sirius_video",
  "skype",
  "sylapsvideo",
  "tandem",
  "tandemvideo",
  "whereby",
  // Other.
  "baa-for-hipaa",
  "basecamp3",
  "chatbase",
  // Payments.
  "alby",
  "btcpayserver",
  "hitpay",
  "mock-payment-app",
] as const;

export type AppsMode = "core" | "selected" | "all" | "none";

export type AppsPolicy = {
  mode: AppsMode;
  /** Apps explicitly added on top of the mode. */
  enabled: string[];
  /** Apps always removed, whatever the mode says. */
  disabled: string[];
  /** null means every app is allowed (mode=all with no denylist). */
  allowed: ReadonlySet<string> | null;
};

const MODES: readonly AppsMode[] = ["core", "selected", "all", "none"];

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

function parseList(value: string | undefined): string[] {
  if (!value) return [];
  return value
    .split(/[\s,;]+/)
    .map(normalize)
    .filter(Boolean);
}

export function getAppsMode(): AppsMode {
  const raw = normalize(process.env.NEWCAL_APPS_MODE || "core");
  if (MODES.includes(raw as AppsMode)) return raw as AppsMode;
  return "core";
}

export function getAppsPolicy(): AppsPolicy {
  const mode = getAppsMode();
  const enabled = parseList(process.env.NEWCAL_ENABLED_APPS);
  const disabled = [...parseList(process.env.NEWCAL_DISABLED_APPS), ...RETIRED_APPS];

  // `all` cannot be expressed as a positive set; isAppAllowed still applies the
  // denylist after seeing allowed === null.
  if (mode === "all") {
    return { mode, enabled, disabled, allowed: null };
  }

  const base = mode === "core" ? [...CORE_APPS] : [];
  const allowed = new Set<string>([...base, ...enabled].map(normalize));
  for (const slug of disabled) allowed.delete(slug);

  return { mode, enabled, disabled, allowed };
}

/**
 * True when the app may be listed, seeded and opened.
 *
 * Pass every identifier the app is known by (slug and dirName) because older
 * installations keep the directory name while the public slug changed.
 */
export function isAppAllowed(...identifiers: Array<string | null | undefined>): boolean {
  const policy = getAppsPolicy();
  const names = identifiers.filter(Boolean).map((value) => normalize(value as string));
  if (names.length === 0) return false;

  if (names.some((name) => policy.disabled.includes(name))) return false;
  if (policy.allowed === null) return true;
  return names.some((name) => policy.allowed?.has(name));
}

export function isAppTemplate(app: { isTemplate?: boolean }): boolean {
  return app.isTemplate === true;
}
