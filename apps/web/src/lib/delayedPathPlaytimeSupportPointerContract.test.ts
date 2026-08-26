import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("delayed/path/playtime tips point at Support FAQ", () => {
  it("keeps spacing honesty and path-choice rescue in EN + pt-BR", () => {
    for (const key of [
      "quiz.delayedSpacing",
      "quiz.modeDelayedBlurb",
      "path.shapez",
      "path.staticTip",
      "home.pathsUnlockBlurb",
      "settings.playtimeHint",
      "toast.stageGateBlurb",
      "home.backupRestored",
    ] as const) {
      expect(t(key, "en")).toMatch(/Support FAQ/i);
      expect(t(key, "pt-BR")).toMatch(/Suporte/i);
    }
    expect(t("quiz.delayedSpacing", "en")).toMatch(/12 hours|Gate-1/i);
  });
});
