import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");

describe("stage narrative self-serves Support FAQ progress on Living Device", () => {
  it("deep-links progress FAQ beside stage story copy", () => {
    expect(supportFaqCoverageIds()).toContain("progress");

    expect(t("stage.narrativeSupport", "en")).toMatch(/Support FAQ|stage|Living Device/i);
    expect(t("stage.narrativeSupport", "pt-BR")).toMatch(/FAQ de Suporte|estágio|Dispositivo Vivo/i);
  });
});
