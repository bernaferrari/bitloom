import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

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
    // Steam stranger honesty: no cloud yet, progress local
    expect(t("settings.cloud", "en").toLowerCase()).toMatch(/no cloud|local/);
    expect(t("settings.playtimeHint", "en")).toMatch(/AppID/i);

    const root = join(dirname(fileURLToPath(import.meta.url)), "../");
    const hay = [
      "editor/CircuitStudioApp.tsx",
      "pages/HomePage.tsx",
      "editor/ShareCard.tsx",
    ]
      .map((rel) => {
        try {
          return readFileSync(join(root, rel), "utf8");
        } catch {
          return "";
        }
      })
      .join("\n");
    expect(hay).toMatch(/settings\.cloud|home\.crashBody|share\.aiAssist|home\.brand/);
  });
});
