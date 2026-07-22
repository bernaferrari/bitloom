import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { labCoachDockAllowed } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const assess = readFileSync(join(here, "../editor/AssessmentPanel.tsx"), "utf8");
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("delayed + voltage + spine tips", () => {
  it("keeps early dock calm", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
  });

  it("teaches spaced retrieval, valid levels, spine order", () => {
    expect(assess).toMatch(/data-delayed-locked/);
    expect(assess).toMatch(/data-delayed-tip/);
    expect(assess).toMatch(/exam\.delayedTipGoal/);
    expect(assess).toMatch(/data-voltage-panel/);
    expect(assess).toMatch(/data-voltage-tip/);
    expect(assess).toMatch(/volt\.tipBlurb/);
    expect(app).toMatch(/data-stage-spine/);
    expect(app).toMatch(/data-stage-spine-tip/);
    expect(app).toMatch(/spine\.tipGoal/);
    expect(app).toMatch(/spine\.tipBlurb/);
  });
});
