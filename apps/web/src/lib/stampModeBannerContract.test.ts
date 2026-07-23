import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("stamp mode banner + Esc cancel", () => {
  it("shows armed stamp banner naming Living Device and clears arm on Escape", () => {
    expect(app).toMatch(/data-stamp-mode-banner/);
    expect(app).toMatch(/chrome\.stampModeGoal/);
    expect(app).toMatch(/chrome\.stampModeBlurb/);
    expect(app).toMatch(/armedFoundryMod\(\)/);
    expect(app).toMatch(/setArmedFoundryMod\(null\)/);
    expect(app).toMatch(/chrome\.stampModeCancel/);
    expect(t("chrome.stampModeGoal", "en")).toMatch(/Stamp mode|\{name\}/);
    expect(t("chrome.stampModeBlurb", "en")).toMatch(/Living Device|Esc|board/i);
    expect(t("chrome.stampModeBlurb", "pt-BR")).toMatch(/Dispositivo Vivo|Esc|placa/i);
    expect(t("chrome.stampModeCancel", "en")).toMatch(/cleared|Stamp/i);
  });
});
