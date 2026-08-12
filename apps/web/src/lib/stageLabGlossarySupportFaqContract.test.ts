import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");

describe("stage/lab/glossary/free-play/clear/blueprint/seq Support FAQ", () => {
  it("deep-links progress mit emptyEndgame testStructure hierarchy deck", () => {
    for (const id of ["progress", "mit", "emptyEndgame", "testStructure", "hierarchy", "deck"] as const) {
      expect(supportFaqCoverageIds()).toContain(id);
    }

    expect(t("toast.stageGateSupport", "en")).toMatch(/Support FAQ|stage|Living Device/i);
    expect(t("lab.hintSupport", "pt-BR")).toMatch(/FAQ de Suporte|lab|Dispositivo Vivo/i);
    expect(t("glossary.tipSupport", "en")).toMatch(/Support FAQ|glossary|Living Device/i);
    expect(t("freePlay.tipSupport", "en")).toMatch(/Support FAQ|free play|Living Device/i);
    expect(t("clear.tipSupport", "en")).toMatch(/Support FAQ|clear|Living Device/i);
    expect(t("blueprint.emptySupport", "en")).toMatch(/Support FAQ|blueprint|Living Device/i);
    expect(t("spine.labPathSupport", "en")).toMatch(/Support FAQ|lab path|Living Device/i);
    expect(t("layers.viaTipSupport", "en")).toMatch(/Support FAQ|via|Living Device/i);
    expect(t("settings.uiScaleSupport", "pt-BR")).toMatch(/FAQ de Suporte|Deck|Dispositivo Vivo/i);
    expect(t("seq.tipSupport", "en")).toMatch(/Support FAQ|sequential|Living Device/i);
    expect(t("confirm.resetCertDevice", "en")).toMatch(/Living Device/i);
    expect(t("confirm.resetProgressApp", "pt-BR")).toMatch(/Dispositivo Vivo/i);
  });
});
