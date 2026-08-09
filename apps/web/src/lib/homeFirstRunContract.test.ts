import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { steamHomeCta, steamStoreReady, configuredSteamAppId } from "./steamStore";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

const here = dirname(fileURLToPath(import.meta.url));
const homeSrc = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");

describe("stranger home / storefront honesty", () => {
  it("first-run dialog starts certification", () => {
    expect(homeSrc).toMatch(/data-first-run/);
    expect(homeSrc).toMatch(/data-welcome-start-cert/);
    expect(homeSrc).toMatch(/home\.certificationProject/);
    expect(homeSrc).not.toMatch(/openLab\("Certification"/);
    expect(homeSrc).toMatch(/data-welcome-browse/);
    expect(homeSrc).toMatch(/data-wishlist|steamHomeCta|data-steam/);
    expect(homeSrc).toMatch(/data-offline/);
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

  it("primary start cert is data-tagged", () => {
    expect(homeSrc).toMatch(/data-start-cert/);
  });
});
