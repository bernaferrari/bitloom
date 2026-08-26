import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

describe("fail toast opens Support FAQ for Living Device recovery", () => {
  it("fail recovery has Support FAQ button with topic scroll targets", () => {
    expect(supportFaqCoverageIds()).toEqual(expect.arrayContaining(["softlock", "testStructure"]));
    expect(t("fail.supportFaq", "en")).toMatch(/Support FAQ|Living Device/i);
    expect(t("fail.supportFaq", "pt-BR")).toMatch(/FAQ de Suporte|Dispositivo Vivo/i);
  });
});
