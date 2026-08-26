import { describe, expect, it } from "vitest";
import { ACHIEVEMENTS, achievementsForMission } from "./achievements";
import { achievementCopy } from "./achievementCopy";
import { STEAM_ACHIEVEMENT_API } from "./steamBridge";

describe("Mealy/Moore elective unlocks output-timing achievement", () => {
  it("maps sf.mealy-moore to mealy_timing with Steam pack parity", () => {
    expect(achievementsForMission("sf.mealy-moore")).toEqual(
      expect.arrayContaining(["mealy_timing", "fsm_pulse"]),
    );
    const row = ACHIEVEMENTS.find((a) => a.id === "mealy_timing")!;
    expect(row.blurb).toMatch(/Living Device|Mealy|Moore/i);
    const pt = achievementCopy("mealy_timing", "pt-BR", row);
    expect(pt.title).toMatch(/Timing|saída/i);
    expect(pt.blurb).toMatch(/Dispositivo Vivo|Mealy|Moore/i);
    expect(STEAM_ACHIEVEMENT_API.mealy_timing).toBe("ACH_MEALY_TIMING");
    expect(ACHIEVEMENTS.map((a) => a.id)).toContain("mealy_timing");
  });
});
