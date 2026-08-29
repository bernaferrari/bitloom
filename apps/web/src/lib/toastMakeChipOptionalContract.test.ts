import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("Make Chip + path unlock toasts avoid FOMO pressure", () => {
  it("make-chip blurb frames stamp as optional width", () => {
    for (const loc of ["en", "pt-BR"] as const) {
      const b = t("toast.makeChipBlurb", loc);
      expect(b).toMatch(/Living Device|Dispositivo Vivo/i);
      expect(b.toLowerCase()).toMatch(/optional|opcional|when you want|quando quiser/);
      expect(t("toast.stageGateGoal", loc)).toMatch(/Living Device|Dispositivo Vivo/i);
      expect(t("toast.unlockedPath", loc)).toMatch(/Support FAQ|Suporte|path/i);
      expect(t("status.pocketCoreNote", loc)).toMatch(
        /black box|caixa-preta|Living Device|Dispositivo Vivo/i,
      );
      expect(t("status.pocketCoreNote", loc).toLowerCase()).toMatch(/honest|honesta/);
    }
  });
});
