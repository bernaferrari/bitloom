import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("place/wire mode banners are independent of foundry inventory", () => {
  it("wire and place banners are not nested under modules.length > 0", () => {
    const wireIdx = app.indexOf("data-wire-mode-banner");
    const placeIdx = app.indexOf("data-place-mode-banner");
    const invIdx = app.indexOf("data-foundry-inventory-panel");
    const modulesGate = 'foundryFloor().modules.length > 0';
    expect(wireIdx).toBeGreaterThan(0);
    expect(placeIdx).toBeGreaterThan(0);
    expect(invIdx).toBeGreaterThan(0);
    // inventory still gated
    const invGateIdx = app.lastIndexOf(modulesGate, invIdx);
    expect(invGateIdx).toBeGreaterThan(0);
    expect(invGateIdx).toBeLessThan(invIdx);
    // wire/place banners appear before inventory gate (not inside it)
    expect(wireIdx).toBeLessThan(invGateIdx);
    expect(placeIdx).toBeLessThan(invGateIdx);
    expect(app).toMatch(/tool\(\) === "wire"/);
    expect(app).toMatch(/tool\(\) === "place"/);
    expect(t("coach.regHold", "en")).toMatch(/Living Device|hold|CLK/i);
    expect(t("coach.timingDelay", "en")).toMatch(/Living Device|delay|Timed path/i);
    expect(t("chrome.keyboardTipBlurb", "en")).toMatch(/Living Device|R runs/i);
    expect(t("chrome.controllerTipBlurb", "en")).toMatch(/Living Device|Support FAQ/i);
    expect(t("settings.deck", "en")).toMatch(/Living Device|Deck/i);
  });
});
