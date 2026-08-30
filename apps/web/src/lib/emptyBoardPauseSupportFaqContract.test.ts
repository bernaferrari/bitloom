import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

describe("empty board + pause tip self-serve Support FAQ", () => {
  it("deep-links softlock/hierarchy and teaches MIT place-wire-predict-test", () => {
    expect(supportFaqCoverageIds()).toContain("softlock");
    expect(supportFaqCoverageIds()).toContain("hierarchy");
    expect(t("empty.boardSupport", "en")).toMatch(/Support FAQ|empty|board/i);
    expect(t("empty.boardSupport", "pt-BR")).toMatch(/FAQ de Suporte|placa vazia|placa/i);
    expect(t("pause.tipSupport", "en")).toMatch(/Support FAQ|pause|board/i);
    expect(t("pause.tipSupport", "pt-BR")).toMatch(/FAQ de Suporte|pausa|placa/i);
    expect(t("empty.newBoardBody", "en")).toMatch(/Choose.+click the board.+wire.+Predict.+Test/i);
    expect(t("empty.newBoardBody", "pt-BR")).toMatch(
      /Escolha.+clique na placa.+ligue.+Preveja.+Teste/i,
    );
  });
});
