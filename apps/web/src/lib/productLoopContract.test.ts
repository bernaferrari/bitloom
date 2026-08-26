import { describe, expect, it } from "vitest";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";
import { CURRICULUM_STAGES } from "./curriculumStages";
import { configuredSteamAppId, steamStoreReady } from "./steamStore";
import { listResetKeys, PROGRESS_RESET_KEYS } from "./softlockRecovery";

describe("product loop (cert → path → stages)", () => {
  it("cert 17 + 6 stages + path continue exist", () => {
    expect(CERTIFICATION_CAPSULE_IDS).toHaveLength(17);
    expect(CURRICULUM_STAGES.length).toBeGreaterThanOrEqual(6);
  });

  it("softlock escapes on home and studio; Steam AppID stays honest", () => {
    expect(PROGRESS_RESET_KEYS.join(" ")).toMatch(/missions/);
    expect(listResetKeys().length).toBeGreaterThan(5);
    expect(configuredSteamAppId()).toBe(0);
    expect(steamStoreReady()).toBe(false);
  });
});
