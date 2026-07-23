import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("why panel Living Device pedagogy", () => {
  it("why empty tip and blurb tie causal explain to Living Device lamps", () => {
    expect(app).toMatch(/why\.emptyTip/);
    expect(app).toMatch(/data-why-empty-tip/);
    expect(t("why.emptyTip", "en")).toMatch(/Living Device|causal|driver/i);
    expect(t("why.emptyTip", "pt-BR")).toMatch(/Dispositivo Vivo|causal|driver/i);
    expect(t("why.blurb", "en")).toMatch(/Living Device|symptom|provenance/i);
    expect(t("why.blurb", "pt-BR")).toMatch(/Dispositivo Vivo|sintoma|proveni/i);
    expect(t("why.empty", "en")).toMatch(/Living Device/i);
    expect(t("why.placeholder", "en")).toMatch(/Living Device|lamps/i);
    expect(t("settings.deckTipBlurb", "en")).toMatch(/Living Device|Support FAQ/i);
  });
});
