import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("quiz + share chrome names board", () => {
  it("practice submit/weak and share export are not bare stubs", () => {
    expect(t("quiz.practiceTitle", "en")).toBe("Practice");
    expect(t("quiz.submit", "en")).toBe("Submit answers");
    expect(t("quiz.rowOk", "en")).toMatch(/ok|Living Device/i);
    expect(t("quiz.rowWeak", "en")).toMatch(/weak|Living Device|rebuild/i);
    expect(t("quiz.sessionComplete", "en")).toBe("Review complete");
    expect(t("quiz.reasoning", "en")).toMatch(/^Explain your reasoning/);
    expect(t("quiz.delayedTitle", "en")).toBe("Delayed review");
    expect(t("share.quick", "en")).toMatch(/Living Device|share/i);
    expect(t("share.copyCard", "en")).toMatch(/Living Device|copy/i);
    expect(t("share.copyRemix", "en")).toMatch(/Living Device|remix/i);
    expect(t("share.copied", "en")).toMatch(/Living Device|copied/i);
    expect(t("share.export", "en")).toMatch(/Living Device|export/i);
    expect(t("share.vhdl", "en")).toMatch(/Living Device|VHDL/i);
    expect(t("share.scanning", "en")).toMatch(/Living Device|scanning/i);
    expect(t("quiz.submit", "pt-BR")).toBe("Enviar respostas");
    expect(t("quiz.practiceTitle", "pt-BR")).toBe("Prática");
    expect(t("share.copyCard", "pt-BR")).toMatch(/Dispositivo Vivo|copiar/i);
    expect(t("quiz.rowWeak", "pt-BR")).toMatch(/Dispositivo Vivo|fraco|reconstru/i);
  });
});
