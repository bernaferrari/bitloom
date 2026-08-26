import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { supportFaqItems } from "./supportFaq";

describe("tour + deck tip chrome i18n", () => {
  it("tour next/done and steam input map use t()", () => {
    expect(t("chrome.controllerTipBody", "pt-BR")).toMatch(/controle|Deck/i);
    expect(t("tour.next", "pt-BR")).toMatch(/Próximo|Proximo/i);
    expect(t("tour.done", "pt-BR")).toMatch(/Concluir|Pronto/i);
    expect(t("chrome.steamInputMap", "pt-BR")).toMatch(/Steam Input/i);
    expect(t("chrome.steamInputMap", "pt-BR")).not.toBe(t("chrome.steamInputMap", "en"));
  });

  it("FAQ documents exam-draft softlock wipe", () => {
    const exam = supportFaqItems("en").find((x) => x.id === "exam")!;
    expect(exam.a).toMatch(/draft|weak-domain|labHint|Living Device|readiness/i);
  });
});
