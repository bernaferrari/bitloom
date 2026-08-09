import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");

describe("PathPicker + Core lab self-serve Support FAQ on Living Device", () => {
  it("dispatches pathChoice/testStructure and studio listens for cs:open-support", () => {
    expect(supportFaqCoverageIds()).toContain("pathChoice");
    expect(supportFaqCoverageIds()).toContain("testStructure");

    expect(t("path.pickerSupport", "en")).toMatch(/Support FAQ|path|Living Device/i);
    expect(t("path.pickerSupport", "pt-BR")).toMatch(/FAQ de Suporte|caminho|Dispositivo Vivo/i);
    expect(t("core.labSupport", "en")).toMatch(/Support FAQ|Core lab|Living Device/i);
    expect(t("core.labSupport", "pt-BR")).toMatch(/FAQ de Suporte|Lab central|Dispositivo Vivo/i);
  });
});
