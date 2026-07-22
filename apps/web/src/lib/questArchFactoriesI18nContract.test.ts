import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "tab.quest",
  "tab.arch",
  "stuck.openQuest",
  "fail.openQuestLock",
  "cta.openQuestLock",
  "cta.writeInQuest",
  "rail.backToQuest",
  "rail.cpuFactories",
  "status.pathChosen",
  "status.questPickY",
  "coach.gate1Boss",
  "coach.rv32iSum",
  "arch.status",
  "research.tip",
] as const;

describe("Quest/Arch/factories chrome localized in pt-BR", () => {
  it("uses Missão / Arq / fábricas for stranger-facing chrome", () => {
    for (const k of KEYS) {
      const pt = t(k, "pt-BR");
      expect(pt, k).not.toMatch(/\bQuest\b/);
      expect(pt, k).not.toMatch(/\bArch\b/);
      expect(pt, k).not.toMatch(/\bfactories\b/i);
    }
    expect(t("tab.quest", "pt-BR")).toBe("Missão");
    expect(t("tab.arch", "pt-BR")).toBe("Arq");
    expect(t("rail.cpuFactories", "pt-BR")).toMatch(/[Ff]ábricas/);
    expect(t("coach.gate1Boss", "pt-BR")).toMatch(/Missão|tabela/);
    expect(t("tab.quest", "en")).toMatch(/Quest/i);
    expect(t("tab.arch", "en")).toMatch(/Arch/i);
  });
});
