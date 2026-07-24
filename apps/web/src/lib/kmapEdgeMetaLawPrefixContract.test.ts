import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "status.kmapTransfer",
  "status.kmapNotesIncomplete",
  "status.kmapDeskMissing",
  "status.edgeStepBtn",
  "status.whyCausal",
  "status.waveIdle",
  "status.magnetOn",
  "status.cycleDifficultyTip",
  "status.lockedN",
  "status.logisimImportFailed",
  "status.flowOff",
  "syllabus.week2Focus",
  "syllabus.week2Title",
] as const;

describe("K-map/edge/meta tips lead with Law/Lei on Living Device", () => {
  it("EN Law: and PT Lei: for K-map prove-Y, Edge step, and Hardline Predict", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("status.kmapTransfer", "en")).toMatch(/prove Y|K-map/i);
    expect(t("status.edgeStepBtn", "en")).toMatch(/D→Q|Edge step/i);
    expect(t("status.cycleDifficultyTip", "en")).toMatch(/Predict-first|Hardline/i);
    expect(t("status.cycleDifficultyTip", "pt-BR")).toMatch(/[Rr]ígido|Prever/i);
    expect(t("status.cycleDifficultyTip", "pt-BR")).not.toMatch(/\bHardline\b/);
    expect(t("status.kmapDeskMissing", "pt-BR")).toMatch(/esqueleto|Mesa/i);
    expect(t("status.edgeStepBtn", "pt-BR")).toMatch(/Passo de borda · amostra D→Q/i);
    expect(t("status.cycleDifficultyTip", "en")).toMatch(/optional|honest|FOMO/i);
    expect(t("status.cycleDifficultyTip", "pt-BR")).toMatch(/opcional|honestidade|FOMO/i);
  });
});
