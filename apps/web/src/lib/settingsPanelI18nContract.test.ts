
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("settings panel i18n", () => {
  it("settings dialog chrome and toggles use t()", () => {
    expect(app).toMatch(/t\("settings\.title", localeId\(\)\)/);
    expect(app).toMatch(/t\("settings\.mute", localeId\(\)\)/);
    expect(app).toMatch(/t\("settings\.deck", localeId\(\)\)/);
    expect(app).toMatch(/t\("settings\.keymap\.move", localeId\(\)\)/);
    expect(app).toMatch(/data-settings-panel/);
    expect(app).toMatch(/data-keymap-card/);
    expect(t("settings.title", "pt-BR")).toMatch(/Ajustes/);
    expect(t("settings.mute", "pt-BR")).toMatch(/Silenciar/);
  });
});
