import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("path difficulty chrome teaches hardline Predict-first", () => {
  it("EN+pt-BR cycle/difficulty tips name Predict and optional demand", () => {
    for (const loc of ["en", "pt-BR"] as const) {
      const cycle = t("status.cycleDifficultyTip", loc);
      expect(cycle).toMatch(/hardline|rígido|gentle|suave/i);
      expect(cycle).toMatch(/Predict|Prever/i);
      expect(cycle.toLowerCase()).toMatch(/optional|opcional|fomo|honest/);
      expect(t("status.assist.hardlineLiving", loc)).toMatch(
        /Predict|Prever|Living Device|Dispositivo Vivo/i,
      );
      expect(t("status.assist.gentleLiving", loc)).toMatch(/Living Device|Dispositivo Vivo/i);
      expect(t("status.aiDisabledHardline", loc)).toMatch(/Predict|Prever|Why|Por quê/i);
    }
    expect(t("status.cycleDifficultyTip", "en")).not.toBe(t("status.cycleDifficultyTip", "pt-BR"));
  });
});
