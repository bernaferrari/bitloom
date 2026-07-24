import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "status.setupHoldPass",
  "status.stampPartial",
  "status.stampDone",
  "status.overBudget",
  "status.connectedMatches",
  "status.clickPlaceWire",
  "status.clickPlace",
  "status.aiDisabledHardline",
  "status.widthOpen",
  "status.truthBridgeCollapse",
  "status.bridgeHolds",
  "status.noNetlist",
  "status.magnetOff",
  "fail.predictFirst",
  "fail.structureFailed",
  "coach.stepToggle",
  "coach.stepTest",
  "coach.posedgeCapture",
  "coach.clickToPlace",
  "coach.firstHourRescue",
  "coach.counterSnap",
  "coach.bitFlipped",
  "coach.capturedQ",
  "path.choose",
  "path.difficulty",
  "path.pickerTip",
  "path.certDonePick",
  "arch.tipGoal",
  "arch.tipBlurb",
  "chrome.placeModeGoal",
  "chrome.wireModeGoal",
  "stuck.failTitle",
] as const;

describe("setup/hold stamp path coach tips lead with Law/Lei on Living Device", () => {
  it("EN Law: and PT Lei: for capture edges, stamp wire, and path depth", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("status.setupHoldPass", "en")).toMatch(/setup\/hold|capture edges/i);
    expect(t("status.stampDone", "en")).toMatch(/Wire|ports/i);
    expect(t("status.connectedMatches", "en")).toMatch(/lock prediction|Test structure/i);
    expect(t("path.difficulty", "en")).toMatch(/Predict first/i);
    expect(t("status.aiDisabledHardline", "pt-BR")).toMatch(/rígido|Prever|Por quê/i);
    expect(t("stuck.failTitle", "en")).toMatch(/Support FAQ/i);
    expect(t("coach.firstHourRescue", "pt-BR")).toMatch(/FAQ de Suporte/i);
  });
});
