import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "status.pipeOpen",
  "status.branchPcOpen",
  "coach.setupFail",
  "coach.proveHold",
  "coach.nextHazard",
  "core.help",
  "core.modePipe5",
  "core.runTip",
  "mission.lockPredict",
  "coach.stepPredict",
  "status.assist.predict",
  "status.questPickY",
  "status.openCmosFirst",
  "status.rvSpineTesting",
  "status.seedApplied",
  "status.seedRestored",
  "toast.bridgeHolds",
  "chrome.stampModeGoal",
  "coach.posedgePlus1",
  "coach.posedgeClk",
  "coach.rfHold",
  "status.whyEq",
  "status.timedPathOn",
  "status.foundryFloorOpen",
  "status.blockNestAlu",
] as const;

describe("pipe/hazard/setup-hold tips lead with Law/Lei on Living Device", () => {
  it("EN Law: and PT Lei: for CPI hazards, setup/hold, and Predict lock", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("status.pipeOpen", "en")).toMatch(/hazard|CPI/i);
    expect(t("status.pipeOpen", "pt-BR")).toMatch(/risco|CPI/i);
    expect(t("coach.nextHazard", "pt-BR")).toMatch(/risco/i);
    expect(t("coach.nextHazard", "pt-BR")).not.toMatch(/\bhazard\b/i);
    expect(t("status.branchPcOpen", "en")).toMatch(/control hazard|next-PC/i);
    expect(t("status.branchPcOpen", "pt-BR")).toMatch(/risco de controle|next-PC/i);
    expect(t("coach.setupFail", "en")).toMatch(/too late|edge/i);
    expect(t("coach.proveHold", "en")).toMatch(/stable after the edge/i);
    expect(t("core.modePipe5", "en")).toMatch(/stalls/i);
    expect(t("core.modePipe5", "pt-BR")).toMatch(/pausas/i);
    expect(t("core.help", "pt-BR")).toMatch(/pausas|desvios/i);
    expect(t("core.help", "pt-BR")).not.toMatch(/\bstalls\b/i);
    expect(t("core.help", "pt-BR")).not.toMatch(/branches taken/i);
    expect(t("mission.lockPredict", "en")).toMatch(/lock prediction|Test/i);
    expect(t("status.seedApplied", "pt-BR")).toMatch(/Placa inicial/i);
    expect(t("status.seedRestored", "pt-BR")).toMatch(/Seed|restaurado|remonte/i);
    expect(t("core.runTip", "pt-BR")).toMatch(/Monte|explique/i);
    expect(t("core.runTip", "pt-BR")).not.toMatch(/\bRODE\b|\bEXPLIQUE\b|\bMONTE\b/);
  });
});
