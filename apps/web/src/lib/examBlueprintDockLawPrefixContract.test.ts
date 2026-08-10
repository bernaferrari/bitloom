import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "exam.tipExamBlurb",
  "blueprint.emptyTip",
  "exam.resultFailBlurb",
  "exam.rebuildLabCta",
  "exam.delayedTipGoal",
  "exam.delayedTipBlurb",
  "dock.wireAria",
  "dock.placeAria",
  "debug.explainValue",
  "cta.writeInQuest",
  "cta.placeStarter",
  "cta.openCmosForge",
  "clear.kicker",
  "chrome.showValues",
  "mission.truthTable",
  "status.edgeTickBtn",
  "banner.controllerHint",
  "banner.viewerTip",
] as const;

describe("exam, blueprint, and dock localization", () => {
  it("keeps both catalogs complete without prescribing repetitive chrome prefixes", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).not.toBe(key);
      expect(pt, key).not.toBe(key);
      expect(en.trim().length, key).toBeGreaterThan(3);
      expect(pt.trim().length, key).toBeGreaterThan(3);
    }
    expect(t("exam.tipExamBlurb", "en")).toMatch(/truth tables|offline on purpose/i);
    expect(t("exam.resultFailBlurb", "en")).toMatch(/Support FAQ|weak domains/i);
    expect(t("exam.delayedTipBlurb", "en")).toMatch(/not FOMO|Support FAQ/i);
    expect(t("banner.controllerHint", "en")).toMatch(/Support FAQ|A Test/i);
    expect(t("blueprint.emptyTip", "pt-BR")).toMatch(/EXPLICAR|Dispositivo Vivo/i);
    expect(t("dock.wireAria", "en")).toMatch(/\(W\)/);
  });
});
