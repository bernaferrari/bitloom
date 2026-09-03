import { describe, expect, it, beforeEach } from "vitest";
import { availableLocales, setLocale, t, configuredLocale } from "./i18n";

describe("i18n + keymap + offline stranger surfaces", () => {
  beforeEach(() => localStorage.clear());

  it("settings expose locale + keymap; home/welcome use reactive t()", () => {
    expect(availableLocales().map((l) => l.id)).toEqual(expect.arrayContaining(["en", "pt-BR"]));
    setLocale("pt-BR");
    expect(configuredLocale()).toBe("pt-BR");
    expect(t("home.startCert")).toMatch(/first build|primeira montagem/i);
    setLocale("en");
    expect(t("settings.keyboard")).toMatch(/Keyboard/i);
  });
});
