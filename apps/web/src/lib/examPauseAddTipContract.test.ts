import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { labCoachDockAllowed } from "./labCoachPolicy";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const assess = readFileSync(join(here, "../editor/AssessmentPanel.tsx"), "utf8");
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("exam + pause + add coach tips", () => {
  it("keeps early dock calm", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
  });

  it("teaches closed-book exam, local progress, adder rule", () => {
    expect(assess).toMatch(/data-exam-tip/);
    expect(assess).toMatch(/data-exam-tip-goal/);
    expect(assess).toMatch(/exam\.tipExamGoal/);
    expect(assess).toMatch(/exam\.tipPracticeGoal/);
    expect(app).toMatch(/data-pause-overlay/);
    expect(app).toMatch(/data-pause-tip/);
    expect(app).toMatch(/pause\.tipGoal/);
    expect(app).toMatch(/pause\.tipBlurb/);
    expect(dock).toMatch(/data-add-coach/);
    expect(dock).toMatch(/data-add-rule/);
    expect(dock).toMatch(/majority/);
    expect(dock).toMatch(/data-add-blurb/);
    expect(t("exam.tipExamGoal", "pt-BR")).not.toEqual(t("exam.tipExamGoal", "en"));
  });
});
