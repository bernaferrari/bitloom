import { describe, expect, it } from "vitest";
import { configuredSteamAppId, steamStoreReady } from "./steamStore";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";
import { teachingSpineComplete } from "./curriculumStages";

describe("DECK checklist names MIT software packs", () => {
  it("lists living/cert/post-cert packs for human playtests", () => {
    expect(configuredSteamAppId()).toBe(0);
    expect(steamStoreReady()).toBe(false);
    expect(CERTIFICATION_CAPSULE_IDS).toHaveLength(17);
    expect(teachingSpineComplete([])).toBe(false);
  });
});
