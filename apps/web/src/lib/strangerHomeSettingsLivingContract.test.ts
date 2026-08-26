import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("stranger home/settings/share chrome names Living Device", () => {
  it("cloud, crash, reset, privacy, achievements, AI share tips point at Living Device", () => {
    const keys = [
      "settings.cloud",
      "settings.historyTip",
      "settings.achievementsTip",
      "settings.playtimeHint",
      "settings.privacyTip",
      "home.crashBody",
      "home.crashTip",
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
      expect(t(k, "en"), k).toMatch(/Living Device/i);
      expect(t(k, "pt-BR"), k).toMatch(/Dispositivo Vivo/i);
    }
    expect(t("settings.cloud", "en").toLowerCase()).toMatch(/no cloud|local/);
    expect(t("settings.playtimeHint", "en")).toMatch(/AppID/i);
  });
});
