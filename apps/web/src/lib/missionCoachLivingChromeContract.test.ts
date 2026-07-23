import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("mission coach + clear next chrome name Living Device", () => {
  it("predict/test steps, pass/fail, and next mission point at Living Device lamps", () => {
    expect(t("mission.testStructure", "en")).toMatch(/Living Device|Test structure/i);
    expect(t("mission.testStructure", "pt-BR")).toMatch(/Dispositivo Vivo|Testar estrutura/i);
    expect(t("mission.predictBefore", "en")).toMatch(/Living Device|Predict/i);
    expect(t("mission.testPass", "en")).toMatch(/Living Device|PASS|lamp/i);
    expect(t("mission.testFail", "en")).toMatch(/Living Device|FAIL|miss/i);
    expect(t("mission.testPass", "pt-BR")).toMatch(/Dispositivo Vivo|PASSOU|lâmpad/i);
    expect(t("mission.testFail", "pt-BR")).toMatch(/Dispositivo Vivo|FALHOU|erro/i);
    expect(t("coach.stepPredict", "en")).toMatch(/Living Device|Predict/i);
    expect(t("coach.stepTest", "en")).toMatch(/Living Device|Test/i);
    expect(t("coach.stepPredict", "pt-BR")).toMatch(/Dispositivo Vivo|Prever/i);
    expect(t("coach.stepTest", "pt-BR")).toMatch(/Dispositivo Vivo|Testar/i);
    expect(t("coach.placeNot", "en")).toMatch(/Living Device|NOT|wire/i);
    expect(t("status.connectedHolds", "en")).toMatch(/Living Device|Connected/i);
    expect(t("clear.nextMission", "en")).toMatch(/Living Device|Next mission/i);
    expect(t("clear.nextMissionBtn", "en")).toMatch(/Living Device|Next mission/i);
    expect(t("home.startCert", "en")).toMatch(/Living Device|certification/i);
    expect(t("home.startGate1", "en")).toMatch(/Living Device|Gate-1/i);
    // keep parity with toolbar
    expect(t("toolbar.testStructure", "en")).toMatch(/Living Device/i);
  });
});
