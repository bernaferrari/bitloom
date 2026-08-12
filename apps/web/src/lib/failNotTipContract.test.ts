import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { notTipForMission } from "./notTip";
import { coachFirstFail, missionById, checkMission } from "./missions";
import { labCoachDockAllowed } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));

describe("fail toast + notTip (Steam softlock)", () => {
  it("blink fail coach is actionable and tip exists", () => {
    const m = missionById("sf.blink")!;
    const check = checkMission(
      m,
      [
        { id: "a", typeId: "C-INPUT", x: 0, y: 0, label: "A" },
        { id: "y", typeId: "C-OUTPUT", x: 80, y: 0, label: "Y" },
      ] as never[],
      [] as never[],
    );
    expect(check.ok).toBe(false);
    const line = coachFirstFail(check, m);
    expect(line.toLowerCase()).toMatch(/not|place|wire|first/);
    const tip = notTipForMission("sf.blink")!;
    expect(tip.truth).toMatch(/A=0|Y=1|NOT/i);
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
  });

});
