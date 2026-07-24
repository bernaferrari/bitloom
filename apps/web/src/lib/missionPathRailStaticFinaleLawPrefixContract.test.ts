import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "status.pathChosen",
  "status.noFurtherMissions",
  "status.missionCleared",
  "status.nextMissionKept",
  "status.pathLogicCraft",
  "status.staticFinaleSubmit",
  "status.staticFinaleQuest",
  "status.questReviewSubmit",
  "status.questArchCards",
  "status.progressResetQuest",
  "status.relatedLockedTip",
  "status.labelPinsMatch",
  "status.unknownMission",
  "toast.nextMissionBeat",
  "syllabus.thisBeat",
  "rail.unlockStage1Mit",
  "rail.gate1First",
  "rail.error",
  "rail.pathDelayedReady",
  "rail.labBeat",
  "rail.requiredBeat",
  "rail.continueBeat",
  "rail.backToQuest",
  "home.examCleared",
  "home.continueBeat",
  "chrome.wireModeBlurb",
  "settings.mute",
  "settings.cleanMode",
  "empty.newBoardWire",
] as const;

describe("mission/path/rail/static-finale tips lead with Law/Lei on Living Device", () => {
  it("EN Law: and PT Lei: for spine-first path, static dark desk, and beat progress", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("status.staticFinaleSubmit", "en")).toMatch(/dark until leave|no sim/i);
    expect(t("status.pathLogicCraft", "en")).toMatch(/Boolean craft|Make Chip/i);
    expect(t("rail.gate1First", "en")).toMatch(/17\/17|Gate-1/i);
    expect(t("rail.error", "en")).toMatch(/Support FAQ/i);
    expect(t("status.pathLogicCraft", "pt-BR")).toMatch(/ofício|Dispositivo Vivo/i);
    expect(t("status.staticFinaleSubmit", "pt-BR")).toMatch(/apagado|Missão/i);
    expect(t("rail.backToQuest", "pt-BR")).toMatch(/Missão/i);
    expect(t("settings.mute", "pt-BR")).toMatch(/Silenciar|conclusão|lâmpadas/i);
    expect(t("toast.beatCleared", "en")).toMatch(/^Law:.*Beat \{beat\}\/\{beats\} complete/);
    expect(t("toast.beatCleared", "pt-BR")).toMatch(/^Lei:.*Batida/);
    expect(t("rail.labBeat", "pt-BR")).toMatch(/Batida/);
    expect(t("status.pathLogicCraft", "pt-BR")).toMatch(/Ofício lógico/);
  });
});
