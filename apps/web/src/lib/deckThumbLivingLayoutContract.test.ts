import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const css = readFileSync(join(here, "../index.css"), "utf8");
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("Deck thumb-safe layout keeps Living Device readable", () => {
  it("deck mode enlarges dock/rail targets, Living Device, demand controls, and stamp chips", () => {
    expect(app).toMatch(/data-deck-mode/);
    expect(app).toMatch(/data-controller-tip/);
    expect(css).toContain('[data-deck-mode="true"]');
    expect(css).toContain("Deck thumb-safe factory chrome");
    expect(css).toContain(".cs-dock");
    expect(css).toContain("scale(1.06)");
    expect(css).toMatch(/\[data-deck-mode="true"\][\s\S]*?\.cs-rail-btn[\s\S]*?min-height:\s*2\.75rem/);
    expect(css).toContain("min(20rem");
    expect(css).toMatch(/\.cs-living-cell[\s\S]*?min-height:\s*0\.65rem/);
    expect(css).toMatch(/\[data-demand-raise\][\s\S]*?min-height:\s*2\.5rem/);
    expect(css).toMatch(/\[data-foundry-stamp-chip\][\s\S]*?min-height:\s*2\.75rem/);
    expect(css).toMatch(/\[data-make-chip\][\s\S]*?min-height:\s*2\.75rem/);
    expect(t("chrome.controllerTipBody", "en")).toMatch(/Living Device|pad|Steam Deck|top-right/i);
    expect(t("chrome.controllerTipBlurb", "en")).toMatch(/Living Device|Support FAQ|Softlock/i);
    expect(t("banner.deckHint", "en")).toMatch(/A\/B\/Start|Living Device|Support FAQ/i);
    expect(t("chrome.controllerTipBody", "pt-BR")).toMatch(/Dispositivo Vivo|Deck|superior direito/i);
    expect(t("chrome.controllerTipBlurb", "pt-BR")).toMatch(/Dispositivo Vivo|Suporte|softlock|trava/i);
    expect(t("banner.deckHint", "pt-BR")).toMatch(/Layout Deck|A\/B\/Start|Dispositivo Vivo/i);
  });
});
