
import { describe, expect, it, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t, setLocale } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const assess = readFileSync(join(here, "../editor/AssessmentPanel.tsx"), "utf8");
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("quiz + clear toast i18n", () => {
  beforeEach(() => localStorage.clear());

  it("assessment chrome and clear toast use t()", () => {
    expect(assess).toMatch(/t\("quiz\.examTitle", localeId\(\)\)/);
    expect(assess).toMatch(/t\("quiz\.submit", localeId\(\)\)/);
    expect(assess).toMatch(/t\("quiz\.closedTool", localeId\(\)\)/);
    expect(assess).not.toMatch(/export function AssessmentPanel\(props: \{\s*const \[localeId\]/);
    expect(app).toMatch(/t\("clear\.kicker", localeId\(\)\)/);
    expect(app).toMatch(/t\("clear\.keepReviewing", localeId\(\)\)/);
    setLocale("pt-BR");
    expect(t("quiz.examTitle")).toMatch(/Exame|Gate/i);
    expect(t("clear.kicker")).toMatch(/MISSÃO|CONCLU/i);
    expect(t("quiz.submit")).toMatch(/Enviar/i);
  });
});
