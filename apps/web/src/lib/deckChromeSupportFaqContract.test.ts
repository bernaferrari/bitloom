import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");

describe("width/hierarchy/keyboard/controller/why/viewer/quit Support FAQ", () => {
  it("deep-links hierarchy deck testStructure softlock from chrome tips", () => {
    for (const id of ["hierarchy", "deck", "testStructure", "softlock"] as const) {
      expect(supportFaqCoverageIds()).toContain(id);
    }

    expect(t("width.tipBlurb", "en")).toMatch(/Living Device|width|Make Chip/i);
    expect(t("width.tipSupport", "en")).toMatch(/Support FAQ|width|Living Device/i);
    expect(t("width.tipSupport", "pt-BR")).toMatch(/FAQ de Suporte|largura|Dispositivo Vivo/i);
    expect(t("hierarchy.tipSupport", "en")).toMatch(/Support FAQ|hierarchy|Living Device/i);
    expect(t("chrome.keyboardTipSupport", "en")).toMatch(/Support FAQ|keyboard|Living Device/i);
    expect(t("chrome.controllerTipSupport", "pt-BR")).toMatch(/FAQ de Suporte|controle|Dispositivo Vivo/i);
    expect(t("why.emptySupport", "en")).toMatch(/Support FAQ|Why|Living Device/i);
    expect(t("banner.viewerSupport", "en")).toMatch(/Support FAQ|viewer|Living Device/i);
    expect(t("quit.tipSupport", "pt-BR")).toMatch(/FAQ de Suporte|sair|Dispositivo Vivo/i);
  });
});
