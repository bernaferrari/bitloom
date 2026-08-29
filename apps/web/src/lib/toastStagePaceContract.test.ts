import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("stage advance toasts keep MIT pace without FOMO grow pressure", () => {
  it("EN+pt-BR next/build toasts invite continue-when-ready on Living Device", () => {
    for (const loc of ["en", "pt-BR"] as const) {
      const build = t("toast.buildNext", loc);
      const next = t("toast.nextMission", loc);
      expect(build).toMatch(/Living Device|Dispositivo Vivo/i);
      expect(build.toLowerCase()).toMatch(
        /pace|ritmo|open|abertos|when ready|quando quiser|continue/,
      );
      expect(build.toLowerCase()).not.toMatch(/\bgrow(ing)?\b|\bcresce\b/);
      expect(next).toMatch(/Living Device|Dispositivo Vivo/i);
      expect(next.toLowerCase()).toMatch(/when ready|quando quiser|continue|pronto/);
      expect(t("toast.stageStartBeat", loc)).toMatch(
        /Predict|Prever|Living Device|Dispositivo Vivo/i,
      );
      expect(t("toast.gateFallback", loc)).toMatch(
        /Predict|Prever|Living Device|Dispositivo Vivo|Gates|Portas/i,
      );
    }
    expect(t("toast.buildNext", "en")).not.toBe(t("toast.buildNext", "pt-BR"));
  });
});
