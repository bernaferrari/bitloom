import { describe, expect, it, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t, setLocale } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");

describe("home hero i18n", () => {
  beforeEach(() => localStorage.clear());

  it("hero and factory loop use t() with Signal Foundry fantasy", () => {
    expect(home).toMatch(/data-home-hero/);
    expect(home).toMatch(/t\("home\.hero1", localeId\(\)\)/);
    expect(home).toMatch(/t\("home\.lede", localeId\(\)\)/);
    expect(home).toMatch(/t\("home\.how1", localeId\(\)\)/);
    expect(home).toMatch(/home\.loopFactory|data-home-loop-factory/);
    expect(home).not.toMatch(/>Digital circuits</);
    setLocale("en");
    expect(t("home.hero1")).toMatch(/Shape live signals|live signals/i);
    expect(t("home.loopFactory")).toMatch(/Make Chip/);
    setLocale("pt-BR");
    expect(t("home.hero1")).toMatch(/sinais|Modele/i);
    expect(t("home.how1", "pt-BR")).toMatch(/Construa|observe|Dispositivo/i);
    expect(t("home.how3", "pt-BR")).toMatch(/Make Chip|chip/i);
  });
});
