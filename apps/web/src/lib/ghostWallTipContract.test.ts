import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { notTipForMission } from "./notTip";
import { labCoachDockAllowed } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("ghost cost + wall meter tips", () => {
  it("keeps first-hour dock calm", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
    expect(notTipForMission("sf.blink")).toBeTruthy();
  });

  it("app teaches ghost cost and width wall", () => {
    expect(app).toMatch(/data-ghost-cost/);
    expect(app).toMatch(/data-ghost-tip/);
    expect(app).toMatch(/data-ghost-tip-goal/);
    expect(app).toMatch(/ghost\.tipGoal/);
    expect(app).toMatch(/ghost\.tipBlurb/);
    expect(app).toMatch(/data-wall-meter/);
    expect(app).toMatch(/data-width-wall-tip/);
    expect(app).toMatch(/data-width-wall-tip-goal/);
    expect(app).toMatch(/width\.tipBlurb/);
    expect(app).toMatch(/data-width-wall-tip/);
  });
});
