import { describe, expect, it } from "vitest";
import { ONBOARD_STEPS } from "./onboardingChecklist";
import { onboardStepCopy } from "./onboardCopy";

describe("onboard MIT loop blurbs lead with Law/Lei on Living Device", () => {
  it("EN steps and PT overlays keep Predict→Test physics honesty", () => {
    expect(ONBOARD_STEPS.map((s) => s.id)).toEqual([
      "open_quest",
      "predict",
      "place_or_seed",
      "test_structure",
      "next_mission",
    ]);
    for (const step of ONBOARD_STEPS) {
      expect(step.blurb, step.id).toMatch(/^Law:/);
      expect(step.blurb, step.id).toMatch(/Living Device/);
      const pt = onboardStepCopy(step.id, "pt-BR", step);
      expect(pt.blurb, step.id).toMatch(/^Lei:/);
      expect(pt.blurb, step.id).toMatch(/Dispositivo Vivo/);
    }
    expect(ONBOARD_STEPS.find((s) => s.id === "predict")!.blurb).toMatch(
      /commit-then-verify|lock Y/i,
    );
    expect(onboardStepCopy("predict", "pt-BR", ONBOARD_STEPS[1]!).blurb.toLowerCase()).toMatch(
      /trave-e-verifique/,
    );
  });
});
