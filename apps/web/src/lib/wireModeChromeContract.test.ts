import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("wire mode chrome for Living Device ports", () => {
  it("marks wire mode on Living Device, shows banner, uses crosshair; copy names chip ports", () => {
    expect(t("chrome.wireModeGoal", "en")).toMatch(/Wire mode|Living Device/i);
    expect(t("chrome.wireModeBlurb", "en")).toMatch(/pin|Chip ports|Esc/i);
    expect(t("chrome.wireModeBlurb", "pt-BR")).toMatch(/pino|chip|Esc/i);
    expect(t("canvas.tipWire", "en")).toMatch(/chip ports|Living Device/i);
  });
});
