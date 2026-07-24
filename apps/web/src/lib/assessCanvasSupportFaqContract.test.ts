import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");
const assess = readFileSync(join(root, "apps/web/src/editor/AssessmentPanel.tsx"), "utf8");
const canvas = readFileSync(join(root, "apps/web/src/editor/CircuitCanvas.tsx"), "utf8");
const app = readFileSync(join(root, "apps/web/src/editor/CircuitStudioApp.tsx"), "utf8");

describe("assessment, voltage, empty canvas self-serve Support FAQ", () => {
  it("deep-links exam/hierarchy/softlock and keeps empty-board tip clickable", () => {
    expect(supportFaqCoverageIds()).toContain("exam");
    expect(supportFaqCoverageIds()).toContain("hierarchy");
    expect(supportFaqCoverageIds()).toContain("softlock");
    expect(assess).toMatch(/data-exam-tip-support-faq/);
    expect(assess).toMatch(/exam\.panelSupport/);
    expect(assess).toMatch(/data-delayed-tip-support-faq/);
    expect(assess).toMatch(/exam\.delayedSupport/);
    expect(assess).toMatch(/data-voltage-tip-support-faq/);
    expect(assess).toMatch(/volt\.panelSupport/);
    expect(assess).toMatch(/topic:\s*"exam"/);
    expect(assess).toMatch(/topic:\s*"hierarchy"/);
    expect(canvas).toMatch(/data-canvas-empty-support-faq/);
    expect(canvas).toMatch(/canvas\.emptySupport/);
    expect(canvas).toMatch(/pointer-events-auto/);
    expect(canvas).toMatch(/topic:\s*"softlock"/);
    expect(app).toMatch(/cs:open-support/);
    expect(t("exam.panelSupport", "en")).toMatch(/Support FAQ|exam|Living Device/i);
    expect(t("exam.panelSupport", "pt-BR")).toMatch(/FAQ de Suporte|exame|Dispositivo Vivo/i);
    expect(t("exam.delayedSupport", "en")).toMatch(/Support FAQ|delayed|Living Device/i);
    expect(t("exam.delayedSupport", "pt-BR")).toMatch(/FAQ de Suporte|recuperação|Dispositivo Vivo/i);
    expect(t("volt.panelSupport", "en")).toMatch(/Support FAQ|voltage|Living Device/i);
    expect(t("volt.panelSupport", "pt-BR")).toMatch(/FAQ de Suporte|tensão|Dispositivo Vivo/i);
    expect(t("canvas.emptySupport", "en")).toMatch(/Support FAQ|empty|Living Device/i);
    expect(t("canvas.emptySupport", "pt-BR")).toMatch(/FAQ de Suporte|placa vazia|Dispositivo Vivo/i);
  });
});
