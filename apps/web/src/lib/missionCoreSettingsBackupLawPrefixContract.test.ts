import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "status.oscillation",
  "settings.historyTip",
  "settings.exportBackup",
  "settings.cloud",
  "settings.backupTipGoal",
  "rail.openShareExports",
  "mission.testStructure",
  "mission.testLabel",
  "mission.testFail",
  "mission.blueprintTipGoal",
  "mission.prereqSoftGap",
  "mission.ownership",
  "core.passRegs",
  "core.cyclesLine",
  "core.sumPass",
  "core.title",
  "share.copyRemix",
  "share.png",
  "share.logisim",
  "share.svg",
  "debug.fanout",
  "toast.stageClearedNext",
  "home.how2",
  "home.crashTitle",
] as const;

describe("mission/core/settings backup tips lead with Law/Lei on Living Device", () => {
  it("EN Law: and PT Lei: for local-first backup, Test fail, and Core OK", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("settings.cloud", "en")).toMatch(/No cloud save|local|Support FAQ/i);
    expect(t("mission.testFail", "en")).toMatch(/^Law:.*FAIL/s);
    expect(t("mission.testFail", "pt-BR")).toMatch(/FALHOU/);
    expect(t("mission.testFail", "pt-BR")).not.toMatch(/\bFAIL\b/);
    expect(t("core.passRegs", "pt-BR")).toMatch(/OK/);
    expect(t("core.passRegs", "pt-BR")).not.toMatch(/\bPASS\b/);
    expect(t("core.sumPass", "pt-BR")).toMatch(/OK|segurou/i);
    expect(t("core.sumPass", "pt-BR")).not.toMatch(/\bPASS\b/);
    expect(t("core.title", "pt-BR")).toMatch(/Lab central/i);
    expect(t("home.how2", "en")).toMatch(/Optional demand|Support FAQ/i);
    expect(t("mission.blueprintTipGoal", "pt-BR")).toMatch(/apagado|Enviar/i);
    expect(t("settings.cloud", "pt-BR")).toMatch(/local primeiro|FAQ de Suporte/i);
  });
});
