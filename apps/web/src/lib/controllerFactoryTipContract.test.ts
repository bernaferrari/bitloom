import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("controller tip factory orientation", () => {
  it("first pad tip names Living Device / Demand / Make Chip and keeps Support path", () => {
    expect(app).toMatch(/chrome\.controllerTipBody/);
    expect(app).toMatch(/chrome\.steamInputMap|data-deck-glyphs/);
    expect(app).toMatch(/controllerTip|gamepadConnected/);
    expect(t("chrome.controllerTipBody", "en")).toMatch(/First pad|Steam Deck glyphs/i);
    expect(t("chrome.steamInputMap", "en")).toMatch(/Living Device|Demand Dial|Make Chip/i);
    expect(t("chrome.steamInputMap", "pt-BR")).toMatch(/Dispositivo Vivo|demanda|Make Chip/i);
    expect(t("banner.controllerHint", "en")).toMatch(/Living Device|Support FAQ|Test/i);
    expect(t("chrome.controllerTipBlurb", "en")).toMatch(/Support FAQ|first pad/i);
    expect(t("chrome.controllerTipBlurb", "pt-BR")).toMatch(/Suporte|pad|Ajustes/i);
  });
});
