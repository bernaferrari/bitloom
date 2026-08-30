import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("pause FAQ + exam retrieval name board", () => {
  it("pause support and exam practice/delayed blurbs are not bare stubs", () => {
    expect(t("pause.supportFaq", "en")).toMatch(/Support FAQ|Living Device/i);
    expect(t("pause.supportFaq", "pt-BR")).toMatch(/FAQ de Suporte|Dispositivo Vivo/i);
    expect(t("exam.tipPracticeBlurb", "en")).toMatch(/wrong answers|retrieval|Living Device/i);
    expect(t("exam.delayedTipBlurb", "en")).toMatch(/waits|delayed check|Living Device/i);
    expect(t("exam.tipPracticeBlurb", "pt-BR")).toMatch(/respostas erradas|Dispositivo Vivo/i);
    expect(t("exam.delayedTipBlurb", "pt-BR")).toMatch(/checagem atrasada|Dispositivo Vivo/i);
    expect(t("home.delayedRetrieval", "en")).toMatch(/Delayed retrieval|Living Device/i);
    expect(t("quiz.delayedTitle", "en")).toBe("Delayed review");
    expect(t("quiz.delayedTitle", "pt-BR")).toBe("Revisão adiada");
    expect(t("settings.mute", "en")).toMatch(/Mute|Living Device|lamps/i);
  });
});
