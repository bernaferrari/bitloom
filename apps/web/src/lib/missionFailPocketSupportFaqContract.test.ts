import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

describe("fail coach, ownership, pocket, xz, primary not-tip Support FAQ", () => {
  it("deep-links testStructure/hierarchy from mission + Living Device chrome", () => {
    expect(supportFaqCoverageIds()).toContain("testStructure");
    expect(supportFaqCoverageIds()).toContain("hierarchy");
    expect(t("mission.failCoachSupport", "en")).toMatch(/Support FAQ|fail|Living Device/i);
    expect(t("mission.ownershipSupport", "pt-BR")).toMatch(
      /FAQ de Suporte|posse|Dispositivo Vivo/i,
    );
    expect(t("why.xzTipSupport", "en")).toMatch(/Support FAQ|X vs Z|Living Device/i);
    expect(t("status.pocketSupport", "en")).toMatch(/Support FAQ|pocket|Living Device/i);
    expect(t("chrome.notTipPrimarySupport", "pt-BR")).toMatch(
      /FAQ de Suporte|Dispositivo Vivo|Dispositivo Vivo/i,
    );
  });
});
