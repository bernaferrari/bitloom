import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { coachToastCopy } from "./coachToastCopy";
import { supportFaqCoverageIds } from "./supportFaq";

describe("wire-bridge rescue opens Support FAQ softlock + blank Living Device toast", () => {
  it("deep-links Support FAQ and drops blank-canvas coach calque", () => {
    expect(supportFaqCoverageIds()).toContain("softlock");
    expect(t("coach.wireBridgeSupport", "en")).toMatch(/Support FAQ|Living Device|wire-bridge/i);
    expect(t("coach.wireBridgeSupport", "pt-BR")).toMatch(/FAQ de Suporte|Dispositivo Vivo|ponte/i);
    expect(t("dock.clearedTip", "en")).toMatch(/explaining why it works/i);
    expect(t("dock.reviewCircuit", "en")).toMatch(/Living Device/i);
    expect(t("dock.clearedPathTip", "en")).toMatch(/Living Device/i);
    expect(coachToastCopy("Blank Living Device · Living Device", "en")).toMatch(/Blank|board/i);
    expect(coachToastCopy("Blank Living Device · Living Device", "pt-BR")).toMatch(
      /Placa|placa|board/i,
    );
    expect(coachToastCopy("Blank Living Device · Living Device", "en").toLowerCase()).not.toMatch(
      /\bcanvas\b/,
    );
  });
});
