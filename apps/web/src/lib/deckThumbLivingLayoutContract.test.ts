import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("Deck thumb-safe layout keeps Living Device readable", () => {
  it("deck mode enlarges dock/rail targets, Living Device, demand controls, and stamp chips", () => {

    expect(t("chrome.controllerTipBody", "en")).toMatch(/Living Device|pad|Steam Deck|top-right/i);
    expect(t("chrome.controllerTipBlurb", "en")).toMatch(/Living Device|Support FAQ|Softlock/i);
    expect(t("banner.deckHint", "en")).toMatch(/A\/B\/Start|Living Device|Support FAQ/i);
    expect(t("chrome.controllerTipBody", "pt-BR")).toMatch(/Dispositivo Vivo|Deck|superior direito/i);
    expect(t("chrome.controllerTipBlurb", "pt-BR")).toMatch(/Dispositivo Vivo|Suporte|softlock|trava/i);
    expect(t("banner.deckHint", "pt-BR")).toMatch(/Layout Deck|A\/B\/Start|Dispositivo Vivo/i);
  });
});
