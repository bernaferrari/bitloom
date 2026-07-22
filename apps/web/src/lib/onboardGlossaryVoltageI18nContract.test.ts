
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ONBOARD_STEPS } from "./onboardingChecklist";
import { onboardStepCopy, onboardStepCoverageIds } from "./onboardCopy";
import { GLOSSARY, glossaryEntryCopy, glossaryCoverageIds } from "./glossary";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const ap = readFileSync(join(here, "../editor/AssessmentPanel.tsx"), "utf8");

describe("onboard + glossary + voltage i18n", () => {
  it("onboarding steps and glossary localize; voltage gatehouse uses t()", () => {
    expect(onboardStepCoverageIds().sort()).toEqual(ONBOARD_STEPS.map((s) => s.id).sort());
    expect(onboardStepCopy("predict", "pt-BR", ONBOARD_STEPS[1]!).title).toMatch(/Preveja/);
    expect(app).toMatch(/onboardStepCopy\(/);
    expect(app).toMatch(/glossaryEntryCopy\(/);
    expect(glossaryCoverageIds().length).toBe(Object.keys(GLOSSARY).length);
    expect(glossaryEntryCopy("setup time", "pt-BR")!.def).toMatch(/estáveis|dados/i);
    expect(ap).toMatch(/volt\.gatehouse/);
    expect(ap).toMatch(/data-voltage-panel/);
    expect(t("volt.gatehouse", "pt-BR")).toMatch(/tensão|Portaria|Voltage/i);
  });
});
