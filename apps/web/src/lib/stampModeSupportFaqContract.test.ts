import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");
const app = readFileSync(join(root, "apps/web/src/editor/CircuitStudioApp.tsx"), "utf8");

describe("stamp mode banner self-serves Support FAQ factory topic", () => {
  it("deep-links factory FAQ and names Living Device on choose-path dock", () => {
    expect(supportFaqCoverageIds()).toContain("factory");
    expect(app).toMatch(/data-stamp-mode-support-faq/);
    expect(app).toMatch(/chrome\.stampModeSupport/);
    expect(app).toMatch(/data-support-faq=\"factory\"/);
    expect(t("chrome.stampModeSupport", "en")).toMatch(/Support FAQ|Living Device|stamp/i);
    expect(t("chrome.stampModeSupport", "pt-BR")).toMatch(/FAQ de Suporte|Dispositivo Vivo|carimb/i);
    expect(t("dock.choosePath", "en")).toMatch(/Living Device|path/i);
    expect(t("dock.choosePath", "pt-BR")).toMatch(/Dispositivo Vivo|caminho/i);
  });
});
