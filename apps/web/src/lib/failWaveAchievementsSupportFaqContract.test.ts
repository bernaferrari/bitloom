import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");

describe("fail-wave + achievements self-serve Support FAQ on Living Device", () => {
  it("deep-links testStructure and achievements topics", () => {
    expect(supportFaqCoverageIds()).toContain("testStructure");
    expect(supportFaqCoverageIds()).toContain("achievements");

    expect(t("status.failWaveSupport", "en")).toMatch(/Support FAQ|Living Device|fail/i);
    expect(t("status.failWaveSupport", "pt-BR")).toMatch(/FAQ de Suporte|Dispositivo Vivo|falhou/i);
    expect(t("settings.achievementsSupport", "en")).toMatch(/Support FAQ|achievement|Living Device/i);
    expect(t("settings.achievementsSupport", "pt-BR")).toMatch(/FAQ de Suporte|conquista|Dispositivo Vivo/i);
    expect(t("status.openFailed", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("budget.limitGatesArea", "en")).toMatch(/Living Device/i);
    expect(t("budget.limitGatesArea", "pt-BR")).toMatch(/Dispositivo Vivo/i);
  });
});
