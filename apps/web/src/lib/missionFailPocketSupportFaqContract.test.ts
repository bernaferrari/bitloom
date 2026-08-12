import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");

describe("fail coach, ownership, pocket, xz, primary not-tip Support FAQ", () => {
  it("deep-links testStructure/hierarchy from mission + board chrome", () => {
    expect(supportFaqCoverageIds()).toContain("testStructure");
    expect(supportFaqCoverageIds()).toContain("hierarchy");

    expect(t("mission.failCoachSupport", "en")).toMatch(/Support FAQ|fail|Living Device/i);
    expect(t("mission.ownershipSupport", "pt-BR")).toMatch(/FAQ de Suporte|posse|Dispositivo Vivo/i);
    expect(t("why.xzTipSupport", "en")).toMatch(/Support FAQ|X vs Z|Living Device/i);
    expect(t("status.pocketSupport", "en")).toMatch(/Support FAQ|pocket|Living Device/i);
    expect(t("chrome.notTipPrimarySupport", "pt-BR")).toMatch(/FAQ de Suporte|placa|Dispositivo Vivo/i);
  });
});
