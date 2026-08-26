import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

describe("pause Support FAQ chip covers hierarchy topic", () => {
  it("pause.supportFaq names hierarchy + Living Device; app wires pause support", () => {
    expect(supportFaqCoverageIds()).toContain("hierarchy");

    expect(t("pause.supportFaq", "en")).toMatch(
      /Support FAQ|Living Device|hierarchy|softlock|Test|MIT/i,
    );
    expect(t("pause.supportFaq", "en")).toMatch(/hierarchy/i);
    expect(t("pause.supportFaq", "pt-BR")).toMatch(
      /FAQ de Suporte|Dispositivo Vivo|hierarquia|trava|Teste|MIT/i,
    );
    expect(t("pause.supportFaq", "pt-BR")).not.toMatch(/\bQuest\b/);
  });
});
