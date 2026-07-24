import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");
const pathPicker = readFileSync(join(root, "apps/web/src/editor/PathPicker.tsx"), "utf8");
const core = readFileSync(join(root, "apps/web/src/editor/CoreLabPanel.tsx"), "utf8");
const app = readFileSync(join(root, "apps/web/src/editor/CircuitStudioApp.tsx"), "utf8");

describe("PathPicker + Core lab self-serve Support FAQ on Living Device", () => {
  it("dispatches pathChoice/testStructure and studio listens for cs:open-support", () => {
    expect(supportFaqCoverageIds()).toContain("pathChoice");
    expect(supportFaqCoverageIds()).toContain("testStructure");
    expect(pathPicker).toMatch(/data-path-picker-support-faq/);
    expect(pathPicker).toMatch(/path\.pickerSupport/);
    expect(pathPicker).toMatch(/cs:open-support/);
    expect(pathPicker).toMatch(/topic:\s*"pathChoice"/);
    expect(core).toMatch(/data-core-lab-support-faq/);
    expect(core).toMatch(/core\.labSupport/);
    expect(core).toMatch(/cs:open-support/);
    expect(core).toMatch(/topic:\s*"testStructure"/);
    expect(app).toMatch(/cs:open-support/);
    expect(t("path.pickerSupport", "en")).toMatch(/Support FAQ|path|Living Device/i);
    expect(t("path.pickerSupport", "pt-BR")).toMatch(/FAQ de Suporte|caminho|Dispositivo Vivo/i);
    expect(t("core.labSupport", "en")).toMatch(/Support FAQ|Core lab|Living Device/i);
    expect(t("core.labSupport", "pt-BR")).toMatch(/FAQ de Suporte|Lab central|Dispositivo Vivo/i);
  });
});
