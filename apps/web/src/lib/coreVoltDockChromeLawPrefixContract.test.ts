import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "status.coreRunFailed",
  "status.coreLabRunFailed",
  "status.coreLabExpectFailed",
  "status.copyBluespecNetlist",
  "status.importClassified",
  "status.pastedInPlace",
  "status.duplicatedInPlace",
  "volt.tipBlurb",
  "dock.clearedTip",
  "dock.clearedWarm",
  "rail.stateMachines",
  "chrome.keyboardTipBlurb",
  "chrome.controllerTipBody",
  "chrome.deckGlyphs",
  "home.restoreFailed",
  "status.partsWires",
  "status.partsWiresPlus",
] as const;

describe("core/volt/dock chrome tips lead with Law/Lei on Living Device", () => {
  it("EN Law: and PT Lei: for Core lab path, CMOS sweep, and Deck glyphs", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("status.coreLabExpectFailed", "en")).toMatch(/x5|Core lab/i);
    expect(t("volt.tipBlurb", "en")).toMatch(/noise margins|CMOS/i);
    expect(t("dock.clearedWarm", "en")).toMatch(/optional width|not a fail timer/i);
    expect(t("chrome.controllerTipBody", "en")).toMatch(/\[A\] Test|Support FAQ/i);
    expect(t("status.coreRunFailed", "pt-BR")).toMatch(/Lab central|Dispositivo Vivo/i);
    expect(t("rail.stateMachines", "pt-BR")).toMatch(/FSM|Dispositivo Vivo/i);
    expect(t("chrome.deckGlyphs", "pt-BR")).toMatch(/Testar|Desfazer/i);
  });
});
