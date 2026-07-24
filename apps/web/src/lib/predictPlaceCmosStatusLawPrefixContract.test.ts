import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "status.predictFirstLock",
  "status.placeComponentFirst",
  "status.placeCodeFirst",
  "status.openedCmos",
  "status.inverterOpenCmos",
  "status.selectPartsFirst",
  "status.selectWireName",
  "home.certSpineBlurb",
  "home.backupRestored",
  "home.resetBlurb",
  "home.resetPrefsBlurb",
  "quiz.supportTipBlurb",
] as const;

describe("predict/place/CMOS status tips lead with Law/Lei on Living Device", () => {
  it("EN Law: and PT Lei: for predict lock, CMOS depth, and cert spine", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("status.predictFirstLock", "en")).toMatch(/Predict|Test structure/i);
    expect(t("status.openedCmos", "en")).toMatch(/pMOS|nMOS/i);
    expect(t("home.certSpineBlurb", "en")).toMatch(/NOT|AND|half-adder|ISA/i);
    expect(t("quiz.supportTipBlurb", "en")).toMatch(/Support FAQ|#support/i);
    expect(t("home.resetBlurb", "pt-BR")).not.toMatch(/\bReset\b/);
  });
});
