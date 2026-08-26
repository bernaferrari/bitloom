import { describe, expect, it, beforeEach } from "vitest";
import { t, setLocale } from "./i18n";

describe("home feature cards i18n", () => {
  beforeEach(() => localStorage.clear());

  it("store features and paths use t(); factory fantasy in pt-BR", () => {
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
