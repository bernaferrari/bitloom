import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "status.bossStaticNotes",
  "status.livingHalfCleared",
  "status.gate1BossStatic",
  "status.gate1BossCleared",
  "status.staticFinaleQuest",
  "status.staticFinaleSubmit",
  "coach.gate1Boss",
  "core.modeSingle",
  "cta.nestRv32i",
  "coach.structTitle",
  "status.coreLabPassX5",
] as const;

describe("boss/finale/single-cycle chrome localized in pt-BR", () => {
  it("uses Chefe / final / ciclo único instead of bare EN boss chrome", () => {
    for (const k of KEYS) {
      const pt = t(k, "pt-BR");
      expect(pt, k).not.toMatch(/\bBoss\b/);
      expect(pt, k).not.toMatch(/\bfinale\b/i);
      expect(pt, k).not.toMatch(/single-cycle/i);
    }
    expect(t("status.gate1BossStatic", "pt-BR")).toMatch(/Chefe Gate 1|final estático/i);
    expect(t("core.modeSingle", "pt-BR")).toMatch(/Ciclo único/i);
    expect(t("core.modeSingle", "en")).toMatch(/Single-cycle/i);
    expect(t("status.bossStaticNotes", "en")).toMatch(/Boss|STATIC|finale/i);
  });
});
