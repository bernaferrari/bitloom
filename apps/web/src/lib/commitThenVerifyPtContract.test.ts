import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { onboardStepCopy } from "./onboardCopy";

describe("first-hour PT uses trave-e-verifique not commit-then-verify", () => {
  it("mission coach + predict help", () => {
    expect(t("mission.centerCoach", "pt-BR").toLowerCase()).toMatch(/trave-e-verifique/);
    expect(t("mission.centerCoach", "pt-BR").toLowerCase()).not.toMatch(/commit-then-verify/);
    expect(t("mission.predictHelp", "pt-BR").toLowerCase()).toMatch(/trave-e-verifique/);
    expect(t("mission.predictHelp", "pt-BR").toLowerCase()).not.toMatch(/commit-then-verify/);
    // EN keeps commit-then-verify pedagogy phrase
    expect(t("mission.centerCoach", "en").toLowerCase()).toMatch(
      /commit-then-verify|commit then verify|lock/,
    );
  });

  it("onboard predict step stays dual-language calm", () => {
    const pred = onboardStepCopy("predict", "pt-BR", {
      title: "Predict first",
      blurb: "Lock Y before sim — commit-then-verify MIT style.",
    });
    expect(pred.blurb.toLowerCase()).toMatch(/trave-e-verifique|trave y/);
    expect(pred.blurb.toLowerCase()).not.toMatch(/commit-then-verify/);
  });
});
