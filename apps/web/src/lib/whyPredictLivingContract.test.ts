import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("Why? and predict chrome name Living Device lamps", () => {
  it("causal why + pred lock status point strangers at Living Device", () => {
    expect(t("why.explainSelected", "en")).toMatch(/Living Device/i);
    expect(t("why.runExplain", "en")).toMatch(/Living Device/i);
    expect(t("why.drivenHigh", "en")).toMatch(/Living Device|lamp|1/i);
    expect(t("why.drivenLow", "en")).toMatch(/Living Device|lamp|0/i);
    expect(t("why.unknown", "en")).toMatch(/Living Device|wire|float/i);
    expect(t("why.summary", "en")).toMatch(/Living Device/i);
    expect(t("why.summary", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("why.fallbackSummary", "en")).toMatch(/Living Device|provenance|sim/i);
    expect(t("why.fallbackSummary", "pt-BR")).toMatch(/Dispositivo Vivo|proveniência|sim/i);
    expect(t("why.fallbackNoProbe", "en")).toMatch(/Living Device|probe|sim/i);
    expect(t("why.fallbackNoProbe", "pt-BR")).toMatch(/Dispositivo Vivo|sonda|sim/i);
    expect(t("status.whySelect", "en")).toMatch(/Living Device|Why/i);
    expect(t("status.predLockedOk", "en")).toMatch(/Living Device|Run|locked/i);
    expect(t("status.predLockedOk", "pt-BR")).toMatch(/Dispositivo Vivo|Rode|travada/i);
    expect(t("status.predLockedCompare", "en")).toMatch(/Living Device|compare/i);
    expect(t("status.predLockedCompare", "pt-BR")).toMatch(/Dispositivo Vivo|compare/i);
    expect(t("status.questPickY", "en")).toMatch(/Living Device|Lock|Quest/i);
    expect(t("fail.predictFirst", "en")).toMatch(/Living Device|Predict/i);
    expect(t("living.simOffHint", "en")).toMatch(/Living Device|Sim off|lamp/i);
  });
});
