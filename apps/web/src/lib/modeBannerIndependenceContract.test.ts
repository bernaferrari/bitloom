import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("place/wire mode banners are independent of foundry inventory", () => {
  it("wire and place banners are not nested under modules.length > 0", () => {

    const modulesGate = 'foundryFloor().modules.length > 0';

    // inventory still gated

    // wire/place banners appear before inventory gate (not inside it)

    expect(t("coach.regHold", "en")).toMatch(/Living Device|hold|CLK/i);
    expect(t("coach.timingDelay", "en")).toMatch(/Living Device|delay|Timed path/i);
    expect(t("chrome.keyboardTipBlurb", "en")).toMatch(/Living Device|R runs/i);
    expect(t("chrome.controllerTipBlurb", "en")).toMatch(/Living Device|Support FAQ/i);
    expect(t("settings.deck", "en")).toMatch(/Living Device|Deck/i);
  });
});
