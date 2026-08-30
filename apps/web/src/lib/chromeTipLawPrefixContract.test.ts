import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "settings.softlockTipSupport",
  "exam.readinessSupport",
  "settings.backupTipSupport",
  "mission.blueprintSupport",
  "mission.relatedSupport",
  "settings.studioTipGoal",
  "settings.uiScaleTip",
  "dock.centerToastNext",
  "status.blankCanvas",
  "status.crumbChip",
  "status.noSeedModule",
  "status.codeMissingSeed",
  "status.plaMissingSeed",
  "status.foundryFloorFail",
  "home.offline",
] as const;

describe("residual stranger chrome tips lead with Law/Lei", () => {
  it("quiz/settings/status/home tips prefix Law:/Lei: with Living Device", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("quiz.heldoutTitle", "en")).toBe("Independent review");
    expect(t("quiz.heldoutTitle", "pt-BR")).toBe("Revisão independente");
    expect(t("quiz.itemProgress", "en")).toMatch(/^Item \{n\} \/ \{total\}/);
    expect(t("quiz.itemProgress", "pt-BR")).toMatch(/^Item \{n\} \/ \{total\}/);
    expect(t("dock.centerToastNext", "pt-BR")).toMatch(/Avançar|ritmo|Prever|Testar/i);
    expect(t("status.codeMissingSeed", "pt-BR")).toMatch(/esqueleto|semente/i);
    expect(t("status.codeMissingSeed", "pt-BR")).not.toMatch(/\bblueprint\b/i);
  });
});
