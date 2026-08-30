import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("Deck comfort tip includes MIT Predict→Test loop", () => {
  it("EN+pt-BR deck tips name Living Device, Predict/Test, Support FAQ", () => {
    for (const loc of ["en", "pt-BR"] as const) {
      const goal = t("settings.deckTipGoal", loc);
      const blurb = t("settings.deckTipBlurb", loc);
      expect(goal + blurb).toMatch(/Living Device|Dispositivo Vivo/i);
      expect(goal + blurb).toMatch(/Predict|Prever|Test/i);
      expect(goal + blurb).toMatch(/Support FAQ|Suporte/i);
      expect(t("coach.boardEmpty", loc)).toMatch(/Living Device|Dispositivo Vivo/i);
      expect(t("coach.boardEmpty", loc)).toMatch(
        /Support FAQ|Suporte|coach|seed|Dispositivo Vivo inicial/i,
      );
    }
    expect(t("settings.deckTipGoal", "en")).not.toBe(t("settings.deckTipGoal", "pt-BR"));
  });
});
