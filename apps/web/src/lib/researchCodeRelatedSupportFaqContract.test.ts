import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");
const app = readFileSync(join(root, "apps/web/src/editor/CircuitStudioApp.tsx"), "utf8");

describe("Research, Code, and related-labs self-serve Support FAQ", () => {
  it("deep-links progress/testStructure on Living Device panels", () => {
    expect(supportFaqCoverageIds()).toContain("progress");
    expect(supportFaqCoverageIds()).toContain("testStructure");
    expect(app).toMatch(/data-research-support-faq/);
    expect(app).toMatch(/research\.supportFaq/);
    expect(app).toMatch(/data-code-support-faq/);
    expect(app).toMatch(/code\.supportFaq/);
    expect(app).toMatch(/data-related-support-faq/);
    expect(app).toMatch(/mission\.relatedSupport/);
    expect(t("research.supportFaq", "en")).toMatch(/Support FAQ|Research|Living Device/i);
    expect(t("research.supportFaq", "pt-BR")).toMatch(/FAQ de Suporte|pesquisa|Dispositivo Vivo/i);
    expect(t("code.supportFaq", "en")).toMatch(/Support FAQ|Code|HDL|Living Device/i);
    expect(t("code.supportFaq", "pt-BR")).toMatch(/FAQ de Suporte|Código|HDL|Dispositivo Vivo/i);
    expect(t("mission.relatedSupport", "en")).toMatch(/Support FAQ|related|Living Device/i);
    expect(t("mission.relatedSupport", "pt-BR")).toMatch(/FAQ de Suporte|relacionad|Dispositivo Vivo/i);
  });
});
