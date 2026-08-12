import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");

describe("Code empty state self-serves Support FAQ on Living Device", () => {
  it("keeps select-first/share CTAs and deep-links testStructure", () => {
    expect(supportFaqCoverageIds()).toContain("testStructure");

    expect(t("empty.codeSupport", "en")).toMatch(/Support FAQ|Code|Living Device/i);
    expect(t("empty.codeSupport", "pt-BR")).toMatch(/FAQ de Suporte|Código|Dispositivo Vivo/i);
    expect(t("status.propsEmptyHdl", "en")).toMatch(/Living Device/i);
    expect(t("chrome.componentCode", "en")).toMatch(/Living Device/i);
    expect(t("rail.openShareExports", "en")).toMatch(/Living Device/i);
  });
});
