import { describe, expect, it } from "vitest";
import { CURRICULUM_STAGES } from "./curriculumStages";
import { t } from "./i18n";

describe("quiz/exam residual and curriculum base name Living Device", () => {
  it("quiz tips, mismatch status, viewer banners, and stage base blurbs keep Living Device", () => {
    expect(t("exam.delayedTipGoal", "en")).toMatch(/Living Device|Spaced|offline/i);
    expect(t("exam.tipPracticeGoal", "en")).toMatch(/Living Device|Practice|weak/i);
    expect(t("quiz.practiceWeakTitle", "en")).toMatch(/Living Device|weak|Practice/i);
    expect(t("quiz.itemProgress", "en")).toMatch(/Living Device|Item|offline/i);
    expect(t("quiz.draftRestored", "en")).toMatch(/Living Device|Draft|labs/i);
    expect(t("quiz.retakeMastery", "en")).toMatch(/Living Device|Retake|labs/i);
    expect(t("status.mismatchedOuts", "en")).toMatch(/Living Device|Mismatched|miss/i);
    expect(t("status.blueprintSharper", "en")).toMatch(/Living Device|Blueprint|dark/i);
    expect(t("banner.viewer", "en")).toMatch(/Living Device|View only|edit/i);
    expect(t("coach.modelShown", "en")).toMatch(/Living Device|Model|demand/i);
    expect(t("status.achievement", "en")).toMatch(/Living Device|Achievement/i);
    expect(t("quiz.practiceWeakTitle", "pt-BR")).toMatch(/Dispositivo Vivo|domínios|Prática/i);
    expect(t("status.mismatchedOuts", "pt-BR")).toMatch(/Dispositivo Vivo|Divergentes|erro/i);
    expect(t("banner.viewer", "pt-BR")).toMatch(/Dispositivo Vivo|leitura|tecido/i);
    for (const st of CURRICULUM_STAGES) {
      expect(st.blurb + " " + st.narrative, st.id).toMatch(/Living Device/i);
    }
  });
});
