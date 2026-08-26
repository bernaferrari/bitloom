import { describe, expect, it, beforeEach } from "vitest";
import { t, setLocale } from "./i18n";

describe("quiz + clear toast i18n", () => {
  beforeEach(() => localStorage.clear());

  it("assessment chrome and clear toast use t()", () => {
    setLocale("pt-BR");
    expect(t("quiz.examTitle")).toMatch(/Exame|Gate/i);
    expect(t("clear.kicker")).toMatch(/MISSÃO|CONCLU/i);
    expect(t("quiz.submit")).toMatch(/Enviar/i);
  });
});
