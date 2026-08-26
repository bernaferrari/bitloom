import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

describe("stage required chips + delayed path quiz self-serve Support FAQ", () => {
  it("deep-links progress/exam and names Living Device", () => {
    expect(supportFaqCoverageIds()).toContain("progress");
    expect(supportFaqCoverageIds()).toContain("exam");

    expect(t("stage.requiredSupport", "en")).toMatch(/Support FAQ|required|Living Device/i);
    expect(t("stage.requiredSupport", "pt-BR")).toMatch(/FAQ de Suporte|obrigat|Dispositivo Vivo/i);
    expect(t("rail.pathDelayedSupport", "en")).toMatch(/Support FAQ|path|quiz|Living Device/i);
    expect(t("rail.pathDelayedSupport", "pt-BR")).toMatch(
      /FAQ de Suporte|caminho|quiz|Dispositivo Vivo/i,
    );
    expect(t("stage.requiredTip", "en")).toMatch(/Living Device/i);
    expect(t("rail.pathDelayedReady", "en")).toMatch(/Living Device/i);
  });
});
