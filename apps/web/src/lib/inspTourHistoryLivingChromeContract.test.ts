import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "insp.code",
  "insp.function",
  "insp.layer",
  "insp.position",
  "insp.align",
  "tour.skip",
  "tour.next",
  "tour.done",
  "lab.resume",
  "history.title",
  "history.empty",
  "history.help",
  "layers.viaTipBefore",
  "layers.viaTipKeys",
] as const;

describe("inspector/tour/history chrome anchors Living Device", () => {
  it("studio inspector sections, tour CTAs, and history empty state name the Living Device", () => {
    for (const key of KEYS) {
      expect(t(key, "en"), key).toMatch(/Living Device/i);
      expect(t(key, "pt-BR"), key).toMatch(/Dispositivo Vivo/i);
    }
    expect(t("tour.next", "pt-BR")).toMatch(/Próximo|Proximo/i);
    expect(t("tour.done", "pt-BR")).toMatch(/Concluir|Pronto/i);
    expect(t("insp.code", "pt-BR")).toMatch(/Código|Codigo/i);
    expect(t("history.empty", "pt-BR")).toMatch(/versões|Dispositivo/i);
    expect(t("tour.skip", "en").length).toBeLessThan(32);
  });
});
