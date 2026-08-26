import { describe, expect, it } from "vitest";
import { missionById } from "./missions";
import { missionTrackOf } from "./missionTrack";
import { labCoachDockAllowed } from "./labCoachPolicy";

const DECK_SEED_MISSIONS = ["sf.alu-or", "sf.counter4", "sf.alu-w4", "sf.rv32i-build"] as const;

describe("deck seed missions + explain handoff", () => {
  it("keeps first-hour calm", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
  });

  it("deck seed missions have starter seeds and honest tracks", () => {
    for (const id of DECK_SEED_MISSIONS) {
      const m = missionById(id);
      expect(m, id).toBeTruthy();
      expect(m!.seed, id).toBeTruthy();
    }
    expect(missionTrackOf(missionById("sf.rv32i-build")!)).toBe("build");
    expect(missionTrackOf({ id: "sf.rv-explain", scaffold: "blueprint" })).toBe("explain");
  });
});
