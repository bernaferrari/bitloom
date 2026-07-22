import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { notTipForMission } from "./notTip";
import { labCoachDockAllowed } from "./labCoachPolicy";
import { needsBuildRescue } from "./firstHour";
import { missionById } from "./missions";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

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

  it("app mounts tip on build rescue toast", () => {
    expect(app).toMatch(/data-build-rescue/);
    expect(app).toMatch(/data-build-rescue-tip/);
    expect(app).toMatch(/data-build-rescue-tip-goal/);
    expect(app).toMatch(/data-build-rescue-tip-place/);
  });
});
