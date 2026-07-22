
import { describe, expect, it, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t, setLocale } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");

describe("home hero i18n", () => {
  beforeEach(() => localStorage.clear());

  it("hero and how-it-plays use t() and pt-BR differs", () => {
    expect(home).toMatch(/data-home-hero/);
    expect(home).toMatch(/t\("home\.hero1", localeId\(\)\)/);
    expect(home).toMatch(/t\("home\.lede", localeId\(\)\)/);
    expect(home).toMatch(/t\("home\.how1", localeId\(\)\)/);
    expect(home).not.toMatch(/>Digital circuits</);
    setLocale("en");
    expect(t("home.hero1")).toMatch(/Digital circuits/i);
    setLocale("pt-BR");
    expect(t("home.hero1")).toMatch(/Circuitos digitais/i);
    expect(t("home.how1", "pt-BR")).toMatch(/Prever/i);
  });
});
