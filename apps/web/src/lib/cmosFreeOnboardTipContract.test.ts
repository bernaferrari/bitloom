import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { labCoachDockAllowed } from "./labCoachPolicy";
import { notTipForMission } from "./notTip";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("cmos coach + free play + onboard tips", () => {
  it("keeps first-hour dock calm", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
    expect(notTipForMission("sf.blink")).toBeTruthy();
  });

  it("surfaces CMOS rule and stranger rails", () => {
    expect(dock).toMatch(/data-cmos-coach/);
    expect(dock).toMatch(/data-cmos-blurb/);
    expect(dock).toMatch(/cmosSnap\(\)!\.blurb/);
    expect(dock).toMatch(/data-cmos-rule/);
    expect(dock).toMatch(/cmos\.forgeTip/);
    expect(app).toMatch(/data-free-play-rail/);
    expect(app).toMatch(/data-free-play-tip/);
    expect(app).toMatch(/rail\.freePlayTip/);
    expect(app).toMatch(/data-onboard-checklist/);
    expect(app).toMatch(/data-onboard-tip/);
    expect(app).toMatch(/home\.welcomeTipGoal/);
  });
});
