import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "status.placeArmedWire",
  "status.connectedPin",
  "status.connectedHolds",
  "status.predLockedAssemble",
  "status.setupHoldDeskMissing",
  "status.simFrozen",
  "status.selectReplace",
  "chrome.keyboardKeys",
  "chrome.controllerTipBlurb",
  "home.supportBlurb",
  "settings.supportBlurb",
  "settings.deckTipGoal",
  "settings.softlockTipGoal",
  "settings.deckTipBlurb",
  "settings.backupTipBlurb",
  "settings.softlockBlurb",
  "settings.playtimeHint",
  "settings.studioTipBlurb",
  "mission.predSupport",
  "debug.supportFaq",
] as const;

describe("wire/connect/settings tips lead with Law/Lei on Living Device", () => {
  it("EN Law: and PT Lei: for wire path, closed-tool desk, and FAQ chrome", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("status.placeArmedWire", "en")).toMatch(/output pin|input pin|path/i);
    expect(t("status.setupHoldDeskMissing", "en")).toMatch(/Blueprint|dark|closed/i);
    expect(t("chrome.keyboardKeys", "en")).toMatch(/Support FAQ|Living Device/i);
    expect(t("settings.softlockBlurb", "pt-BR")).not.toMatch(/\bReset\b/);
    expect(t("settings.backupTipBlurb", "pt-BR")).toMatch(/FAQ de Suporte|Dispositivo Vivo/i);
  });
});
