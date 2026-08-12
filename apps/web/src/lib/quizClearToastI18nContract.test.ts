
import { describe, expect, it, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t, setLocale } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("quiz + clear toast i18n", () => {
  beforeEach(() => localStorage.clear());

  it("assessment chrome and clear toast use t()", () => {

    setLocale("pt-BR");
    expect(t("quiz.examTitle")).toMatch(/Exame|Gate/i);
    expect(t("clear.kicker")).toMatch(/MISSÃO|CONCLU/i);
    expect(t("quiz.submit")).toMatch(/Enviar/i);
  });
});
