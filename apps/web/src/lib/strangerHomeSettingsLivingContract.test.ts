import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("stranger home/settings/share chrome names board", () => {
  it("cloud, crash, reset, privacy, achievements, AI share tips point at board", () => {
    const keys = [
      "settings.cloud",
      "settings.historyTip",
      "settings.achievementsTip",
      "settings.playtimeHint",
      "settings.privacyTip",
      "home.resetBlurb",
      "home.resetPrefsBlurb",
      "home.brand",
      "coach.firstHour",
      "quiz.delayedSpacing",
      "share.aiAssist",
      "share.semanticDiff",
      "share.ghostParts",
      "banner.viewerAria",
    ] as const;
    for (const k of keys) {
      if (k === "quiz.delayedSpacing") {
        expect(t(k, "en")).toMatch(/study break|12 hours|practice/i);
        expect(t(k, "pt-BR")).toMatch(/intervalo|12 horas|praticar/i);
        continue;
      }
      expect(t(k, "en"), k).toMatch(/Living Device|Signal Foundry/i);
      expect(t(k, "pt-BR"), k).toMatch(/Dispositivo Vivo|Signal Foundry/i);
    }
    expect(t("home.crashBody", "en")).toMatch(/local circuits.+saved.+\{msg\}/i);
    expect(t("home.crashBody", "pt-BR")).toMatch(/circuitos locais.+salvos.+\{msg\}/i);
    expect(t("home.crashTip", "en")).toMatch(/Dismiss.+recovery help/i);
    expect(t("home.crashTip", "pt-BR")).toMatch(/Dispense.+ajuda de recuperação/i);
    expect(t("settings.cloud", "en").toLowerCase()).toMatch(/no cloud|local/);
    expect(t("settings.playtimeHint", "en")).toMatch(/AppID/i);
  });
});
