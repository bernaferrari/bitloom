
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("offline/gamepad banner i18n", () => {
  it("offline and controller banners use t()", () => {
    expect(app).toMatch(/t\("banner\.offline", localeId\(\)\)/);
    expect(app).toMatch(/t\("banner\.deckHint", localeId\(\)\)/);
    expect(app).toMatch(/t\("banner\.controllerHint", localeId\(\)\)/);
    expect(app).toMatch(/data-offline-studio/);
    expect(app).toMatch(/data-gamepad-hint/);
    expect(t("banner.offline", "pt-BR")).toMatch(/Offline/);
    expect(t("banner.deckHint", "pt-BR")).toMatch(/Deck/);
  });
});
