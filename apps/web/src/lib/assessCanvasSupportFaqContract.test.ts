import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

describe("assessment, voltage, empty canvas self-serve Support FAQ", () => {
  it("deep-links exam/hierarchy/softlock and keeps empty-board tip clickable", () => {
    expect(supportFaqCoverageIds()).toContain("exam");
    expect(supportFaqCoverageIds()).toContain("hierarchy");
    expect(supportFaqCoverageIds()).toContain("softlock");
    expect(t("exam.panelSupport", "en")).toBe("Open exam help");
    expect(t("exam.panelSupport", "pt-BR")).toBe("Abrir ajuda do exame");
    expect(t("exam.delayedSupport", "en")).toBe("Open delayed-review help");
    expect(t("exam.delayedSupport", "pt-BR")).toBe("Abrir ajuda da revisão adiada");
    expect(t("volt.panelSupport", "en")).toBe("Open voltage help");
    expect(t("volt.panelSupport", "pt-BR")).toBe("Abrir ajuda de tensão");
    expect(t("canvas.emptySupport", "en")).toMatch(/Support FAQ|empty|board/i);
    expect(t("canvas.emptySupport", "pt-BR")).toMatch(/FAQ de Suporte|placa vazia|placa/i);
  });
});
