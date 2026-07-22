import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { notTipForMission } from "./notTip";
import { labCoachDockAllowed } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("predict-first fail + tip", () => {
  it("keeps MIT predict gate calm for blink", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
    expect(notTipForMission("sf.blink")!.goal).toMatch(/NOT|Y/i);
  });

  it("app teaches on predict-first mash", () => {
    expect(app).toMatch(/predict-first/);
    expect(app).toMatch(/data-fail-lock-pred/);
    expect(app).toMatch(/data-fail-predict-tip/);
    expect(app).toMatch(/data-fail-predict-tip-goal/);
    expect(app).toMatch(/data-fail-predict-tip-blurb/);
    expect(app).toMatch(/Predict first/);
  });
});
