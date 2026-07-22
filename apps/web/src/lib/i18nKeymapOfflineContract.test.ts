
import { describe, expect, it, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { availableLocales, setLocale, t, configuredLocale } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");

describe("i18n + keymap + offline stranger surfaces", () => {
  beforeEach(() => localStorage.clear());

  it("settings expose locale + keymap; home/welcome use reactive t()", () => {
    expect(availableLocales().map((l) => l.id)).toEqual(expect.arrayContaining(["en", "pt-BR"]));
    expect(app).toMatch(/data-locale-select/);
    expect(app).toMatch(/data-settings-locale/);
    expect(app).toMatch(/data-keymap-card/);
    expect(app).toMatch(/data-offline-studio/);
    expect(app).toMatch(/t\("settings\.language", localeId\(\)\)/);
    expect(home).toMatch(/t\("home\.startCert", localeId\(\)\)/);
    expect(home).toMatch(/t\("welcome\.title", localeId\(\)\)/);
    expect(home).toMatch(/data-first-run/);
    setLocale("pt-BR");
    expect(configuredLocale()).toBe("pt-BR");
    expect(t("home.startCert")).toMatch(/certifica/i);
    setLocale("en");
    expect(t("settings.keyboard")).toMatch(/Keyboard/i);
  });
});
