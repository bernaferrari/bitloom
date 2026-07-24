import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "home.climbLabs",
  "home.fourWeek",
  "home.steamPending",
  "status.assist.timed",
  "status.needLabelsSeed",
  "status.pocket",
  "quiz.readinessDisclaimer",
  "quiz.readinessBadgeSaved",
  "quiz.timeRemaining",
  "quiz.retry",
  "quiz.retakeMastery",
  "settings.achievementsTip",
  "rail.cpuFactories",
  "mission.skillsLine",
  "mission.blueprintHelp",
  "share.draftAnd",
  "share.copyCard",
  "toast.nextMission",
  "chrome.keyboardDeck",
  "status.styleCopied",
  "syllabus.pathTrack",
  "syllabus.pace",
  "stuck.jumpPath",
  "stuck.labPath",
] as const;

describe("climb-labs/readiness/steam tips lead with Law/Lei on Living Device", () => {
  it("EN Law: and PT Lei: for spine climb, not-MIT-credit, and AppID-not-content-lock", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("home.climbLabs", "en")).toMatch(/boolean → sequential|RV → pipe/i);
    expect(t("quiz.readinessDisclaimer", "en")).toMatch(/not MIT credit|honesty path/i);
    expect(t("home.steamPending", "en")).toMatch(/AppID|Support FAQ|locally/i);
    expect(t("settings.achievementsTip", "en")).toMatch(/mastery, not loot|Support FAQ/i);
    expect(t("quiz.readinessBadgeSaved", "en")).toMatch(/17\/17/i);
    expect(t("home.climbLabs", "pt-BR")).toMatch(/boolean|sequencial|eixo/i);
    expect(t("home.steamPending", "pt-BR")).toMatch(/AppID|FAQ de Suporte|localmente/i);
    expect(t("home.steamPending", "pt-BR")).not.toMatch(/build web\/desktop/);
    expect(t("toast.nextMission", "pt-BR")).toMatch(/Próximo/i);
    expect(t("stuck.labPath", "pt-BR")).toMatch(/eixo|Dispositivo Vivo/i);
  });
});
