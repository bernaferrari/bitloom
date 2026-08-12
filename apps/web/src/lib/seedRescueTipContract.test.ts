import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { notTipForMission } from "./notTip";
import { labCoachDockAllowed } from "./labCoachPolicy";
import { needsSeedRescue } from "./firstHour";
import { missionById } from "./missions";

const here = dirname(fileURLToPath(import.meta.url));

describe("seed rescue + tip (first-hour calm)", () => {
  it("blink empty-ish board needs seed and has tip without early dock", () => {
    const m = missionById("sf.blink")!;
    expect(
      needsSeedRescue({
        mission: m,
        componentCount: 2,
        predictionLocked: true,
        gateCount: 0,
      }),
    ).toBe(true);
    const tip = notTipForMission("sf.blink")!;
    expect(tip.place.toLowerCase()).toMatch(/not|c-not|place/);
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
  });

});
