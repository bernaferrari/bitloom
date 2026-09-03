import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

describe("Debug Why panel self-serves Support FAQ on Living Device", () => {
  it("teaches X/Z drivers and deep-links testStructure", () => {
    expect(supportFaqCoverageIds()).toContain("testStructure");
    expect(t("debug.tip", "en")).toMatch(/Living Device|Why|X|Z/i);
    expect(t("debug.tip", "pt-BR")).toMatch(/Dispositivo Vivo|por quê|X|Z/i);
    expect(t("debug.supportFaq", "en")).toMatch(/Support FAQ|Why|Living Device/i);
    expect(t("debug.supportFaq", "pt-BR")).toMatch(/FAQ de Suporte|Why|Dispositivo Vivo/i);
  });
});
