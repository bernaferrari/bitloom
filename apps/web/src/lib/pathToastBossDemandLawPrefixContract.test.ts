import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "toast.unlockedPath",
  "toast.pathChoiceGoal",
  "status.resetProgressSoft",
  "status.bossStaticDeskMissing",
  "home.pathsBlurb",
  "home.pathStatusLine",
  "home.certified",
  "status.livingHalfCleared",
  "status.bossNotesIncomplete",
  "status.timedPathOff",
  "status.openedPath",
  "status.hoverPinConnect",
  "stuck.restoreSeed",
  "living.makeChipTip",
  "living.demandMinHint",
  "living.demandMaxMakeChip",
  "living.demandMaxHint",
  "living.coachFlowingBlurb",
  "living.coachFirstGlowBlurb",
  "path.enterPath",
  "dock.certTrackDone",
  "rail.openPathQuiz",
  "quiz.pathTitle",
  "path.shapez",
  "home.pathDelayed",
  "home.teachingSpine",
  "clear.keepReviewing",
] as const;

describe("path-toast/boss/demand tips lead with Law/Lei on Living Device", () => {
  it("EN Law: and PT Lei: for cert path choice, boss dark desk, optional demand", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("toast.pathChoiceGoal", "en")).toMatch(/depth track|factory loop|Support FAQ/i);
    expect(t("status.livingHalfCleared", "en")).toMatch(/STATIC FINALE|dark for notes/i);
    expect(t("living.demandMaxMakeChip", "en")).toMatch(/optional Make Chip|not a higher demand/i);
    expect(t("path.shapez", "en")).toMatch(/Support FAQ|machine story/i);
    expect(t("stuck.restoreSeed", "pt-BR")).toMatch(/placa inicial/i);
    expect(t("status.resetProgressSoft", "pt-BR")).toMatch(/Reiniciar/i);
    expect(t("status.resetProgressSoft", "pt-BR")).not.toMatch(/\bResetar\b/);
    expect(t("home.pathsBlurb", "pt-BR")).toMatch(/Suporte/i);
  });
});
