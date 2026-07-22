import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { notTipForMission } from "./notTip";
import { labCoachDockAllowed } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("hierarchy wall + budget fail tips", () => {
  it("keeps early dock calm", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
    expect(notTipForMission("sf.blink")).toBeTruthy();
  });

  it("app teaches on hierarchy wall and budget fail", () => {
    expect(app).toMatch(/data-hierarchy-wall/);
    expect(app).toMatch(/data-hierarchy-tip/);
    expect(app).toMatch(/data-hierarchy-tip-goal/);
    expect(app).toMatch(/hierarchy\.tipBlurb/);
    expect(app).toMatch(/data-fail-budget-tip/);
    expect(app).toMatch(/data-fail-budget-tip-goal/);
    expect(app).toMatch(/budget\.failTipGoal/);
    expect(app).toMatch(/budget\.failTipBlurb/);
  });
});
