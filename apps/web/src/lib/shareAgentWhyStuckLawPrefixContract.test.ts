import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "rail.crystallize",
  "status.place",
  "status.armPlacement",
  "status.importBlocked",
  "status.vhdlReady",
  "status.verilogCopied",
  "status.fullCircuitExport",
  "status.exportedFiles",
  "share.classUnsupported",
  "share.classOpaque",
  "share.classApproximated",
  "share.importReport",
  "share.importCirc",
  "share.localFirst",
  "share.tipBlurb",
  "share.git",
  "share.sandboxMode",
  "agent.reject",
  "agent.accept",
  "agent.acceptAll",
  "agent.acceptSelected",
  "stuck.oscTitle",
  "why.explainSelected",
  "why.runExplain",
  "why.drivers",
  "why.drivenHigh",
  "why.drivenLow",
  "debug.unknownFloat",
  "empty.insideChipBlurb",
  "empty.noShapesBody",
] as const;

describe("share/agent/why/stuck tips lead with Law/Lei on Living Device", () => {
  it("EN Law: and PT Lei: for classification honesty, accept/reject, and drivers", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("share.classUnsupported", "en")).toMatch(/nothing silent-dropped|Unsupported/i);
    expect(t("agent.reject", "en")).toMatch(/unchanged/i);
    expect(t("agent.accept", "en")).toMatch(/apply|Living Device/i);
    expect(t("why.drivenHigh", "en")).toMatch(/strong 1|resolution/i);
    expect(t("stuck.oscTitle", "en")).toMatch(/feedback loop|thrash/i);
    expect(t("share.localFirst", "pt-BR")).toMatch(/local primeiro|Dispositivo Vivo/i);
    expect(t("share.sandboxMode", "pt-BR")).toMatch(/área livre/i);
    expect(t("share.sandboxMode", "pt-BR")).not.toMatch(/\bsandbox\b/i);
    expect(t("agent.reject", "pt-BR")).toMatch(/inalterado|Rejeitar/i);
    expect(t("share.classUnsupported", "pt-BR")).toMatch(/silêncio|Sem suporte/i);
  });
});
