import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("achievements/path/reset/deck tips point at Support FAQ", () => {
  it("keeps mastery, path-not-lock, and softlock-first language", () => {
    for (const key of [
      "settings.achievementsTip",
      "home.resetBlurb",
      "settings.softlockBlurb",
      "home.resetPrefsBlurb",
      "quiz.pathUnlockNote",
      "exam.certDonePath",
      "path.certDonePick",
      "home.pathsBlurb",
      "studio.sandboxFirstLightHint",
      "banner.deckHint",
      "banner.controllerHint",
    ] as const) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en).toMatch(/Support FAQ/i);
      expect(pt).toMatch(/Suporte/i);
      expect(pt).not.toBe(en);
    }
    expect(t("settings.achievementsTip", "en").toLowerCase()).toMatch(/mastery|loot|local|steam/);
    expect(t("quiz.pathUnlockNote", "en").toLowerCase()).toMatch(/badge|path|lock/);
  });
});
