import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("why panel Living Device pedagogy", () => {
  it("why empty tip and blurb tie causal explain to Living Device lamps", () => {
    expect(t("why.emptyTip", "en")).toMatch(/Living Device|causal|driver/i);
    expect(t("why.emptyTip", "pt-BR")).toMatch(/Dispositivo Vivo|causal|driver/i);
    expect(t("why.blurb", "en")).toMatch(/Living Device|symptom|provenance/i);
    expect(t("why.blurb", "pt-BR")).toMatch(/Dispositivo Vivo|sintoma|proveni/i);
    expect(t("why.empty", "en")).toMatch(/Living Device/i);
    expect(t("why.placeholder", "en")).toMatch(/Living Device|lamps/i);
    expect(t("settings.deckTipBlurb", "en")).toMatch(/Living Device|Support FAQ/i);
  });
});
