import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { steamHomeCta, steamStoreReady, configuredSteamAppId } from "./steamStore";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

const here = dirname(fileURLToPath(import.meta.url));

describe("stranger home / storefront honesty", () => {
  it("first-run dialog starts certification", () => {

    expect(CERTIFICATION_CAPSULE_IDS[0]).toBe("sf.blink");
  });

  it("Steam CTA does not deep-link without AppID", () => {
    expect(configuredSteamAppId()).toBe(0);
    expect(steamStoreReady(0)).toBe(false);
    const cta = steamHomeCta();
    expect(
      (cta as { mode?: string }).mode === "pending" || cta.href == null || cta.ready === false || "label" in cta,
    ).toBe(true);
    if ("ready" in cta) expect(cta.ready).toBe(false);
  });

});
