import { describe, expect, it } from "vitest";
import { notTipForMission } from "./notTip";
import { labCoachDockAllowed } from "./labCoachPolicy";
import { needsBuildRescue } from "./firstHour";
import { missionById } from "./missions";

describe("build rescue + tip", () => {
  it("and with I/O but no gate needs build rescue + tip", () => {
    const m = missionById("sf.and")!;
    expect(
      needsBuildRescue({
        mission: m,
        components: [
          { typeId: "C-INPUT" },
          { typeId: "C-INPUT" },
          { typeId: "C-OUTPUT" },
        ] as never[],
        predictionLocked: true,
        wireCount: 0,
      }),
    ).toBe(true);
    const tip = notTipForMission("sf.and")!;
    expect(tip.place.toLowerCase()).toMatch(/and|place|gate/);
    expect(labCoachDockAllowed("sf.and", 0)).toBe(false);
  });
});
