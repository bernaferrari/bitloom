import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "status.remixCopied",
  "settings.downloadBackup",
  "settings.backupOk",
  "quiz.priorPass",
  "quiz.passBadge",
  "mission.testPass",
  "home.recovery",
  "home.gate1ExamPassed",
  "home.backupTitle",
  "home.backupImport",
  "home.backupExport",
  "coach.stepVin",
  "share.logisimHelp",
  "share.localOnlySteam",
  "settings.keymap.controller",
  "settings.perfMode",
  "settings.stayOnClear",
  "settings.reduceMotion",
  "chrome.timedPath",
  "mission.fillNotes",
  "mission.submitStatic",
  "toast.stageGateGoal",
  "why.summary",
  "debug.drivenHigh",
  "debug.drivenLow",
] as const;

describe("quiz/backup/pass/settings tips lead with Law/Lei on Living Device", () => {
  it("EN Law: and PT Lei: for local backup, PASS→OK, and stay-on-clear", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("quiz.passBadge", "en")).toMatch(/PASS|labs still open/i);
    expect(t("quiz.passBadge", "pt-BR")).toMatch(/OK/);
    expect(t("quiz.passBadge", "pt-BR")).not.toMatch(/\bPASS\b/);
    expect(t("mission.testPass", "pt-BR")).toMatch(/PASSOU|batem/i);
    expect(t("settings.stayOnClear", "en")).toMatch(/review.*lamps|before Next/i);
    expect(t("share.logisimHelp", "en")).toMatch(/classified|Support FAQ/i);
    expect(t("home.backupExport", "pt-BR")).toMatch(/Baixar backup|Dispositivo Vivo/i);
    expect(t("settings.keymap.controller", "pt-BR")).toMatch(/Steam Input|Dispositivo Vivo/i);
  });
});
