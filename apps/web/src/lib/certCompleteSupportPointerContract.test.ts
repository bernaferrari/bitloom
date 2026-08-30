import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("cert-complete and settings goals point at Support FAQ", () => {
  it("keeps path-choice and softlock rescue without spoiling closed-book exam", () => {
    for (const key of [
      "toast.stageClearedSpine",
      "home.certified",
      "toast.pathChoiceGoal",
      "home.pathDelayedBlurb",
      "exam.boostHint",
      "exam.resultPassGoal",
      "settings.deckTipGoal",
      "settings.studioTipGoal",
      "settings.supportBlurb",
      "home.supportBlurb",
      "banner.viewerTip",
    ] as const) {
      expect(t(key, "en")).toMatch(
        /Support FAQ|softlock|path choice|Test structure|achievements|Deck/i,
      );
      expect(t(key, "pt-BR")).toMatch(/Suporte|softlock|path|estrutura|conquistas|Deck/i);
    }
    expect(t("home.welcomeTipGoal", "en")).toMatch(/Place.+wire.+Predict.+Test/i);
    expect(t("home.welcomeTipGoal", "pt-BR")).toMatch(/Coloque.+ligue.+Preveja.+Teste/i);
    expect(t("toast.stageClearedSpine", "en")).toMatch(/\{index\}/);
    expect(t("toast.stageClearedSpine", "en")).toMatch(/\{cleared\}/);
    expect(t("exam.tipExamBlurb", "en")).not.toMatch(/Support FAQ/i);
    expect(t("quiz.modeExamBlurb", "en")).not.toMatch(/Support FAQ/i);
  });
});
