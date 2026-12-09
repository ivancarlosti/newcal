import { afterEach, describe, expect, it } from "vitest";

import { CORE_APPS, getAppsPolicy, isAppAllowed } from "./appPolicy";

const ENV_KEYS = ["NEWCAL_APPS_MODE", "NEWCAL_ENABLED_APPS", "NEWCAL_DISABLED_APPS"] as const;
const original = Object.fromEntries(ENV_KEYS.map((key) => [key, process.env[key]]));

function setEnv(values: Partial<Record<(typeof ENV_KEYS)[number], string>>) {
  for (const key of ENV_KEYS) delete process.env[key];
  Object.assign(process.env, values);
}

afterEach(() => {
  for (const key of ENV_KEYS) {
    if (original[key] === undefined) delete process.env[key];
    else process.env[key] = original[key];
  }
});

describe("New Cal app policy", () => {
  it("defaults to the core set", () => {
    setEnv({});
    const policy = getAppsPolicy();
    expect(policy.mode).toBe("core");
    for (const slug of CORE_APPS) expect(isAppAllowed(slug)).toBe(true);
    expect(isAppAllowed("salesforce")).toBe(false);
    expect(isAppAllowed("zapier")).toBe(false);
  });

  it("adds apps to the core set", () => {
    setEnv({ NEWCAL_ENABLED_APPS: "salesforce, hubspot" });
    expect(isAppAllowed("google-calendar")).toBe(true);
    expect(isAppAllowed("salesforce")).toBe(true);
    expect(isAppAllowed("hubspot")).toBe(true);
    expect(isAppAllowed("closecom")).toBe(false);
  });

  it("selects exactly the requested apps", () => {
    setEnv({ NEWCAL_APPS_MODE: "selected", NEWCAL_ENABLED_APPS: "caldav-calendar,zoom" });
    expect(isAppAllowed("caldav-calendar")).toBe(true);
    expect(isAppAllowed("zoom")).toBe(true);
    expect(isAppAllowed("google-calendar")).toBe(false);
  });

  it("keeps the denylist authoritative in every mode", () => {
    setEnv({ NEWCAL_APPS_MODE: "all", NEWCAL_DISABLED_APPS: "paypal" });
    expect(isAppAllowed("google-calendar")).toBe(true);
    expect(isAppAllowed("paypal")).toBe(false);
  });

  it("never allows retired apps", () => {
    setEnv({ NEWCAL_APPS_MODE: "all" });
    expect(isAppAllowed("daily-video")).toBe(false);
    expect(isAppAllowed("dailyvideo")).toBe(false);
    expect(isAppAllowed("jitsi")).toBe(false);
    expect(isAppAllowed("zapier")).toBe(false);
    expect(isAppAllowed("make")).toBe(false);
    expect(isAppAllowed("vimcal")).toBe(false);
  });

  it("allows every app in all mode", () => {
    setEnv({ NEWCAL_APPS_MODE: "all" });
    expect(isAppAllowed("salesforce")).toBe(true);
    expect(isAppAllowed("zoomvideo")).toBe(true);
  });

  it("allows no optional app in none mode", () => {
    setEnv({ NEWCAL_APPS_MODE: "none" });
    expect(isAppAllowed("google-calendar")).toBe(false);
    expect(isAppAllowed("jitsi")).toBe(false);
  });

  it("accepts a directory name as well as the public slug", () => {
    setEnv({ NEWCAL_APPS_MODE: "selected", NEWCAL_ENABLED_APPS: "googlecalendar" });
    expect(isAppAllowed("google-calendar", "googlecalendar")).toBe(true);
  });

  it("falls back to core for an unknown mode", () => {
    setEnv({ NEWCAL_APPS_MODE: "everything" });
    expect(getAppsPolicy().mode).toBe("core");
    expect(isAppAllowed("google-calendar")).toBe(true);
  });
});
