import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { labCoachDockAllowed } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");
const assess = readFileSync(join(here, "../editor/AssessmentPanel.tsx"), "utf8");
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("welcome + exam result + core honesty tips", () => {
  it("keeps early dock calm", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
  });

  it("teaches first-run loop, exam repair, core track honesty", () => {
    expect(home).toMatch(/data-first-run/);
    expect(home).toMatch(/data-welcome-tip/);
    expect(home).toMatch(/home\.welcomeTipGoal/);
    expect(home).toMatch(/home\.welcomeTipBlurb/);
    expect(assess).toMatch(/data-exam-result/);
    expect(assess).toMatch(/data-exam-result-tip/);
    expect(assess).toMatch(/exam\.resultFailGoal/);
    expect(assess).toMatch(/exam\.resultFailBlurb/);
    expect(dock).toMatch(/data-corerun-coach/);
    expect(dock).toMatch(/data-run-rule/);
    expect(dock).toMatch(/core\.runTip/);
    expect(dock).toMatch(/data-run-rule/);
    expect(dock).toMatch(/data-lab-coach-tip/);
    expect(dock).toMatch(/coach\.liveFaceTip/);
  });
});
