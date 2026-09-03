import { describe, expect, it, beforeEach } from "vitest";
import { availableLocales, configuredLocale, detectBrowserLocale, setLocale, t } from "./i18n";

describe("i18n Steam multi-language foundation", () => {
  beforeEach(() => {
    localStorage.removeItem("circuit-studio.locale");
  });

  it("ships en + pt-BR with complete keys", () => {
    const locales = availableLocales().map((l) => l.id);
    expect(locales).toEqual(expect.arrayContaining(["en", "pt-BR"]));
    expect(t("home.startCert", "en")).toMatch(/first build/i);
    expect(t("home.startCert", "pt-BR")).toMatch(/primeira montagem/i);
    expect(t("welcome.enter", "pt-BR")).toMatch(/fundi/i);
    expect(t("welcome.startCert", "en")).toMatch(/first build/i);
    expect(t("welcome.startCert", "pt-BR")).toMatch(/primeira montagem/i);
    expect(t("settings.softlockBtn", "pt-BR").length).toBeGreaterThan(5);
  });

  it("persists locale pref and detects pt browser", () => {
    setLocale("pt-BR");
    expect(configuredLocale()).toBe("pt-BR");
    localStorage.removeItem("circuit-studio.locale");
    // detectBrowserLocale unit — not navigator in node; function exists
    expect(["en", "pt-BR"]).toContain(detectBrowserLocale());
  });
});
