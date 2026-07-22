import { describe, expect, it, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t, setLocale } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");

describe("home feature cards i18n", () => {
  beforeEach(() => localStorage.clear());

  it("store features and paths use t(); factory fantasy in pt-BR", () => {
    expect(home).toMatch(/data-store-features/);
    expect(home).toMatch(/t\("home\.feat1t", localeId\(\)\)/);
    expect(home).toMatch(/t\("home\.feat2b", localeId\(\)\)/);
    expect(home).toMatch(/t\("home\.pathsTitle", localeId\(\)\)/);
    expect(home).not.toMatch(/>MIT-paced labs</);
    expect(home).not.toMatch(/Living truth tables/);
    setLocale("en");
    expect(t("home.feat1t")).toMatch(/Living signal factory|factory/i);
    expect(t("home.feat2t")).toMatch(/Make Chip/i);
    setLocale("pt-BR");
    expect(t("home.feat1t")).toMatch(/Fábrica|sinais|factory/i);
    expect(t("home.feat2t")).toMatch(/Make Chip|chip/i);
    expect(t("home.feat1b")).toMatch(/demanda|vazão|throughput|display/i);
    expect(t("home.pathsTitle")).toMatch(/Caminhos/i);
  });
});
