import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

describe("stuck not-tip, edge, module, privacy Support FAQ + MIT exam depth", () => {
  it("deep-links testStructure hierarchy softlock and deepens exam/mit answers", () => {
    for (const id of ["testStructure", "hierarchy", "softlock", "exam", "mit"] as const) {
      expect(supportFaqCoverageIds()).toContain(id);
    }

    expect(t("stuck.notTipSupport", "en")).toMatch(/Support FAQ|stuck|Living Device/i);
    expect(t("status.edgeStepSupport", "en")).toMatch(/Support FAQ|edge|Living Device/i);
    expect(t("module.tipSupport", "pt-BR")).toMatch(/FAQ de Suporte|hierarquia|Dispositivo Vivo/i);
    expect(t("settings.privacySupport", "en")).toMatch(/Support FAQ|privacy|Living Device/i);
    expect(t("confirm.resetCertShort", "en")).toMatch(/Living Device/i);
    expect(t("confirm.resetCertShort", "pt-BR")).toMatch(/Dispositivo Vivo/i);
  });
});
