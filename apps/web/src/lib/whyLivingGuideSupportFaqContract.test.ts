import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");
const app = readFileSync(join(root, "apps/web/src/editor/CircuitStudioApp.tsx"), "utf8");

describe("Why panel + Living Device guide self-serve Support FAQ", () => {
  it("deep-links testStructure and progress topics on Living Device", () => {
    expect(supportFaqCoverageIds()).toContain("testStructure");
    expect(supportFaqCoverageIds()).toContain("progress");
    expect(app).toMatch(/data-why-support-faq/);
    expect(app).toMatch(/why\.supportFaq/);
    expect(app).toMatch(/data-support-faq=\"testStructure\"/);
    expect(app).toMatch(/data-living-guide-support-faq/);
    expect(app).toMatch(/living\.guideSupport/);
    expect(app).toMatch(/data-support-faq=\"progress\"/);
    expect(t("why.supportFaq", "en")).toMatch(/Support FAQ|Why|Living Device/i);
    expect(t("why.supportFaq", "pt-BR")).toMatch(/FAQ de Suporte|Por quê|Dispositivo Vivo/i);
    expect(t("living.guideSupport", "en")).toMatch(/Support FAQ|Living Device|guide/i);
    expect(t("living.guideSupport", "pt-BR")).toMatch(/FAQ de Suporte|Dispositivo Vivo|guia/i);
  });
});
