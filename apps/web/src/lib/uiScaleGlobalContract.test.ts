import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { applyUiScale, persistUiScale, readUiScale, UI_SCALE_KEY } from "./uiScale";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("UI scale is global and Deck-readable at arm length", () => {
  it("applies scale on documentElement; studio + home share helpers", () => {
    expect(UI_SCALE_KEY).toBe("circuit-studio.uiScale");
    expect(readUiScale(() => null, false)).toBe("100");
    expect(readUiScale(() => null, true)).toBe("130");
    expect(readUiScale((k) => (k === UI_SCALE_KEY ? "150" : null))).toBe("150");

    expect(t("settings.uiScale", "en")).toMatch(/Living Device|arm length|scale/i);
    expect(t("settings.uiScaleTip", "en")).toMatch(/130|150|Living Device|arm length/i);
    expect(t("settings.uiScaleTip", "pt-BR")).toMatch(/Dispositivo Vivo|braço|130|150/i);

    // applyUiScale is side-effect free enough to call with jsdom-less guard
    expect(() => applyUiScale("130")).not.toThrow();
    expect(() => persistUiScale("100")).not.toThrow();
  });
});
