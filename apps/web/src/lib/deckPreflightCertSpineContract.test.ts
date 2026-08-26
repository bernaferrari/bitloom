import { describe, expect, it } from "vitest";
import { configuredSteamAppId, steamStoreReady } from "./steamStore";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

describe("deck preflight cert spine pack", () => {
  it("stamp + readiness report cert spine MIT pack", () => {
    expect(configuredSteamAppId()).toBe(0);
    expect(steamStoreReady()).toBe(false);
    expect(CERTIFICATION_CAPSULE_IDS.length).toBe(17);
  });

  it("pack files exist", () => {
    expect(CERTIFICATION_CAPSULE_IDS).toContain("sf.and");
    expect(CERTIFICATION_CAPSULE_IDS.length).toBeGreaterThan(10);
  });
});
