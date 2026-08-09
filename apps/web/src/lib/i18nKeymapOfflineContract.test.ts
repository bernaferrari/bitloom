
import { describe, expect, it, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { availableLocales, setLocale, t, configuredLocale } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("i18n + keymap + offline stranger surfaces", () => {
  beforeEach(() => localStorage.clear());

  it("settings expose locale + keymap; home/welcome use reactive t()", () => {
    expect(availableLocales().map((l) => l.id)).toEqual(expect.arrayContaining(["en", "pt-BR"]));

    setLocale("pt-BR");
    expect(configuredLocale()).toBe("pt-BR");
    expect(t("home.startCert")).toMatch(/certifica/i);
    setLocale("en");
    expect(t("settings.keyboard")).toMatch(/Keyboard/i);
  });
});
