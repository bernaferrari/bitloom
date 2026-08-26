import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { onboardStepCopy } from "./onboardCopy";
import { ONBOARD_STEPS } from "./onboardingChecklist";
import { coachTitleLabel } from "./coachCta";

describe("pt-BR avoids gamey Limpe for clear/complete", () => {
  it("uses Conclua/Derrote on spine tip, onboard next, coach surfaces", () => {
    expect(t("spine.tipBlurb", "pt-BR")).toMatch(/Conclua/);
    expect(t("spine.tipBlurb", "pt-BR")).not.toMatch(/Limpe/);
    const nextMission = ONBOARD_STEPS.find((s) => s.id === "next_mission")!;
    const placeOrSeed = ONBOARD_STEPS.find((s) => s.id === "place_or_seed")!;
    expect(onboardStepCopy("next_mission", "pt-BR", nextMission).blurb).toMatch(/Conclua/);
    expect(onboardStepCopy("next_mission", "pt-BR", nextMission).blurb).not.toMatch(/Limpe/);
    expect(onboardStepCopy("place_or_seed", "pt-BR", placeOrSeed).blurb.toLowerCase()).not.toMatch(
      /\bseed\b/,
    );
    expect(coachTitleLabel("sf.gate1-boss", "pt-BR")).not.toMatch(/Limpe/);
    expect(coachTitleLabel("sf.gate1-boss", "pt-BR")).toMatch(/Derrote|chefe|Gate-1|NAND/i);
  });
});
