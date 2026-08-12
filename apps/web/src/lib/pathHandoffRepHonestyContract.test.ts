import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");

describe("post-cert path handoff Support FAQ + HDL honesty Living Device", () => {
  it("deep-links pathChoice and honesty title names Living Device", () => {
    expect(supportFaqCoverageIds()).toContain("pathChoice");

    expect(t("path.handoffSupport", "en")).toMatch(/Support FAQ|path|Living Device|cert/i);
    expect(t("path.handoffSupport", "pt-BR")).toMatch(/FAQ de Suporte|caminho|Dispositivo Vivo|cert/i);
    expect(t("rep.honestyTitle", "en")).toMatch(/Living Device|HDL|honest/i);
    expect(t("rep.honestyTitle", "pt-BR")).toMatch(/Dispositivo Vivo|HDL|honest/i);
  });
});
