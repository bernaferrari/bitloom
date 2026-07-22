import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { notTipForMission } from "./notTip";
import { labCoachDockAllowed } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("path choice + celebrate tips", () => {
  it("keeps first-hour dock calm", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
    expect(notTipForMission("sf.blink")!.truth).toBeTruthy();
  });

  it("app teaches after cert path pick and celebrate", () => {
    expect(app).toMatch(/data-path-choice-toast/);
    expect(app).toMatch(/data-path-choice-tip/);
    expect(app).toMatch(/data-path-choice-tip-goal/);
    expect(app).toMatch(/toast\.pathChoiceGoal/);
    expect(app).toMatch(/data-bridge-clear/);
    expect(app).toMatch(/data-celebrate-tip/);
    expect(app).toMatch(/data-celebrate-tip-truth/);
    expect(app).toMatch(/data-celebrate-tip-blurb/);
  });
});
