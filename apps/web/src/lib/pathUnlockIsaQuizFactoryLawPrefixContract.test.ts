import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "home.pathsUnlockBlurb",
  "path.isaSkinLine",
  "path.chooseToast",
  "path.staticTip",
  "status.factoryCpi",
  "status.pocketFrontier",
  "quiz.pathUnlockNote",
  "quiz.overallNeed",
  "quiz.newForm",
  "quiz.heldoutNote",
  "quiz.focusing",
  "quiz.disclaimer",
  "home.syllabusTeaser",
  "home.syllabusHoursHonesty",
  "home.steamLiveBlurb",
  "home.pathDelayedBlurb",
  "home.loopTipGoal",
  "home.beatsAhead",
  "share.logisimSecure",
  "chrome.activeFloor",
  "dock.reviewCircuit",
  "home.rebuildLabProject",
] as const;

describe("path-unlock/ISA/quiz/factory tips lead with Law/Lei on Living Device", () => {
  it("EN Law: and PT Lei: for multi-ISA after spine, exam≠path unlock, and not-MIT-credit hours", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("home.pathsUnlockBlurb", "en")).toMatch(/Boolean spine|Gate-1|Support FAQ/i);
    expect(t("quiz.pathUnlockNote", "en")).toMatch(/17\/17|readiness badge|Support FAQ/i);
    expect(t("quiz.disclaimer", "en")).toMatch(/not official MIT|6\.1910/i);
    expect(t("home.syllabusHoursHonesty", "en")).toMatch(/not MIT credit/i);
    expect(t("share.logisimSecure", "en")).toMatch(/never dropped silently|Support FAQ/i);
    expect(t("path.isaSkinLine", "pt-BR")).toMatch(/ISA|Dispositivo Vivo|ferramentas/i);
    expect(t("quiz.pathUnlockNote", "pt-BR")).toMatch(/17\/17|FAQ de Suporte/i);
    expect(t("home.beatsAhead", "pt-BR")).toMatch(/batidas/i);
  });
});
