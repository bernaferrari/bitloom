import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

describe("empty board + pause tip self-serve Support FAQ", () => {
  it("deep-links softlock/hierarchy and teaches MIT place-wire-predict-test", () => {
    expect(supportFaqCoverageIds()).toContain("softlock");
    expect(supportFaqCoverageIds()).toContain("hierarchy");
    expect(t("empty.boardSupport", "en")).toMatch(/Support FAQ|empty|Living Device/i);
    expect(t("empty.boardSupport", "pt-BR")).toMatch(
      /FAQ de Suporte|placa vazia|Dispositivo Vivo/i,
    );
    expect(t("pause.tipSupport", "en")).toMatch(/Support FAQ|pause|Living Device/i);
    expect(t("pause.tipSupport", "pt-BR")).toMatch(/FAQ de Suporte|pausa|Dispositivo Vivo/i);
    expect(t("empty.newBoardBody", "en")).toMatch(/Living Device/i);
    expect(t("empty.newBoardBody", "en")).toMatch(/predict|place|wire|test/i);
    expect(t("empty.newBoardBody", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("empty.newBoardBody", "pt-BR")).toMatch(/prever|colocar|fio|testar/i);
  });
});
