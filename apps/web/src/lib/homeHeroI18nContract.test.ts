import { describe, expect, it, beforeEach } from "vitest";
import { t, setLocale } from "./i18n";

describe("home hero i18n", () => {
  beforeEach(() => localStorage.clear());

  it("hero and factory loop use t() with Signal Foundry fantasy", () => {
    setLocale("en");
    expect(t("home.hero1")).toMatch(/Shape live signals|live signals/i);
    expect(t("home.loopFactory")).toMatch(/Make Chip/);
    setLocale("pt-BR");
    expect(t("home.hero1")).toMatch(/sinais|Modele/i);
    expect(t("home.how1", "pt-BR")).toMatch(/Construa|observe|Dispositivo/i);
    expect(t("home.how3", "pt-BR")).toMatch(/Make Chip|chip/i);
  });
});
