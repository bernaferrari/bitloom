import { describe, expect, it } from "vitest";
import { listResetKeys, PROGRESS_RESET_KEYS } from "./softlockRecovery";
import { BACKUP_KEYS } from "./localBackup";

describe("softlock reset coverage", () => {
  it("clears unlocks/blueprints/tour/mastery that softlock the spine", () => {
    const keys = listResetKeys("progress");
    for (const k of [
      "circuit-studio.unlocks.v1",
      "circuit-studio.blueprints.v1",
      "circuit-studio.tour.v1",
      "circuit-studio.clearStreak.v1",
      "circuit-foundry.mastery.v1",
      "circuit-studio.missions.v1",
      "circuit-studio.steamAchQueue.v1",
      "circuit-foundry.floor.v1",
      "circuit-foundry.focusMode.v1",
      "circuit-foundry.ownership.v1",
      "circuit-studio.keyTip",
      "circuit-studio.padTip",
    ]) {
      expect(keys).toContain(k);
      expect(PROGRESS_RESET_KEYS as readonly string[]).toContain(k);
    }
    // prefs stay unless asked
    expect(listResetKeys("progress")).not.toContain("circuit-studio.locale");
    expect(listResetKeys("progress_and_prefs")).toContain("circuit-studio.locale");
    // backup carries the same softlock-prone progress
    expect(BACKUP_KEYS as readonly string[]).toEqual(
      expect.arrayContaining([
        "circuit-studio.unlocks.v1",
        "circuit-studio.blueprints.v1",
        "circuit-foundry.mastery.v1",
        "circuit-foundry.floor.v1",
        "circuit-foundry.ownership.v1",
      ]),
    );
  });
});
