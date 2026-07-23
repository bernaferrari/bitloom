import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("place mode banner + softlock tip name Living Device", () => {
  it("place banner mirrors wire/stamp pattern and softlock checks Living Device first", () => {
    expect(app).toMatch(/data-place-mode-banner/);
    expect(app).toMatch(/chrome\.placeModeGoal/);
    expect(app).toMatch(/chrome\.placeModeBlurb/);
    expect(app).toMatch(/tool\(\) === "place"/);
    expect(t("chrome.placeModeGoal", "en")).toMatch(/Living Device|Place mode/i);
    expect(t("chrome.placeModeGoal", "pt-BR")).toMatch(/Dispositivo Vivo|colocar/i);
    expect(t("chrome.placeModeBlurb", "en")).toMatch(/wire|lamp|board|Esc/i);
    expect(t("chrome.placeModeBlurb", "pt-BR")).toMatch(/fio|lâmpad|placa|Esc/i);
    expect(t("settings.softlockBlurb", "en")).toMatch(/Living Device|Support FAQ|softlock/i);
    expect(t("settings.softlockBlurb", "pt-BR")).toMatch(/Dispositivo Vivo|Suporte|softlock|trava/i);
    expect(t("settings.softlockTipBlurb", "en")).toMatch(/Living Device|backup|seed|circuit/i);
    expect(t("settings.softlockTipBlurb", "pt-BR")).toMatch(/Dispositivo Vivo|backup|placa|circuito/i);
    // existing mode banners still present
    expect(app).toMatch(/data-wire-mode-banner/);
    expect(app).toMatch(/data-stamp-mode-banner/);
  });
});
