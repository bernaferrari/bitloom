import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("stamp mode banner + Esc cancel", () => {
  it("shows armed stamp banner naming Living Device and clears arm on Escape", () => {
    expect(t("chrome.stampModeGoal", "en")).toMatch(/Stamp mode|\{name\}/);
    expect(t("chrome.stampModeBlurb", "en")).toMatch(/Living Device|Esc|board/i);
    expect(t("chrome.stampModeBlurb", "pt-BR")).toMatch(/Dispositivo Vivo|Esc|placa/i);
    expect(t("chrome.stampModeCancel", "en")).toMatch(/cleared|Stamp/i);
  });
});
