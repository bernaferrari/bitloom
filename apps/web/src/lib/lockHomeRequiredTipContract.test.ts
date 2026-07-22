import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { labCoachDockAllowed } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");

describe("research lock + still-required + home loop tips", () => {
  it("keeps early dock calm", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
  });

  it("explains locks, required chips, and home loop", () => {
    expect(app).toMatch(/data-research-node/);
    expect(app).toMatch(/data-research-lock-tip/);
    expect(app).toMatch(/research\.lockTipGoal/);
    expect(app).toMatch(/research\.lockTipBlurb/);
    expect(app).toMatch(/data-stage-required-id/);
    expect(app).toMatch(/data-stage-required-tip/);
    expect(app).toMatch(/stage\.requiredTip/);
    expect(home).toMatch(/data-how-it-plays/);
    expect(home).toMatch(/data-home-loop-tip/);
    expect(home).toMatch(/home\.loopTipGoal/);
    expect(home).toMatch(/home\.loopTipBlurb/);
  });
});
