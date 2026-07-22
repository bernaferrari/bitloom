import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../../..");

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
    const env = readFileSync(join(root, "apps/desktop/steam/ENV.example"), "utf8");
    expect(env).toMatch(/steam:ship-check/);
    expect(env).toMatch(/readyForNinetyPlusClaim|N≥10|stranger/i);
  });
});
