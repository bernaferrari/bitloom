import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "status.pathModePredictFirst",
  "status.predLockedOk",
  "status.predLockedCompare",
  "status.pinValuesOn",
  "status.rvOpen",
  "status.testing",
  "status.selectStamp",
  "status.selectionLocked",
  "status.scopedContractFrame",
  "coach.holdFail",
  "coach.proveS0",
  "coach.firstHour",
  "coach.dockTitle",
  "width.tipBlurb",
  "syllabus.week1Focus",
  "syllabus.week3Focus",
  "syllabus.week4Focus",
  "rail.allStagesClear",
  "chrome.stampModeCancel",
  "core.failRegs",
  "home.whyCs",
  "status.logisimPlaceFailed",
] as const;

describe("predict/hold/width/syllabus tips lead with Law/Lei on Living Device", () => {
  it("EN Law: and PT Lei: for predict lock, hold fail, K-maps, and width stamp", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("status.pathModePredictFirst", "en")).toMatch(/Predict first/i);
    expect(t("status.pathModePredictFirst", "pt-BR")).toMatch(/preveja/i);
    expect(t("core.failRegs", "pt-BR")).toMatch(/FALHOU/i);
    expect(t("status.pinValuesOn", "en")).toMatch(/0\/1\/X\/Z/);
    expect(t("coach.holdFail", "en")).toMatch(/too soon after the edge/i);
    expect(t("width.tipBlurb", "en")).toMatch(/bit-slice|stamp width|Support FAQ/i);
    expect(t("width.tipBlurb", "pt-BR")).toMatch(/fatia de bit|carimbe|FAQ de Suporte/i);
    expect(t("width.tipBlurb", "pt-BR")).not.toMatch(/bit-slice/i);
    expect(t("syllabus.week1Focus", "en")).toMatch(/K-maps|mux/i);
    expect(t("syllabus.week3Focus", "en")).toMatch(/setup\/hold/i);
    expect(t("syllabus.week4Focus", "pt-BR")).toMatch(/riscos/i);
    expect(t("syllabus.week4Focus", "pt-BR")).not.toMatch(/\bhazard/i);
    expect(t("status.predLockedOk", "pt-BR")).toMatch(/lâmpadas|Dispositivo Vivo/i);
  });
});
