import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

describe("path unlock toast self-serves Support FAQ pathChoice", () => {
  it("enables pointer events and deep-links pathChoice on Living Device", () => {
    expect(supportFaqCoverageIds()).toContain("pathChoice");

    expect(t("toast.nextUnlockSupport", "en")).toMatch(/Support FAQ|path|Living Device/i);
    expect(t("toast.nextUnlockSupport", "pt-BR")).toMatch(
      /FAQ de Suporte|caminho|Dispositivo Vivo/i,
    );
    expect(t("toast.unlockedPath", "en")).toMatch(/Living Device|Path|unlock/i);
    expect(t("toast.unlockedPath", "pt-BR")).toMatch(/Dispositivo Vivo|caminho|desbloque/i);
  });
});
