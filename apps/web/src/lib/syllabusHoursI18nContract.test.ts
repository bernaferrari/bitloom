import { describe, expect, it } from "vitest";
import { pathHoursLabel, syllabusSummary, weeklySyllabusPlan } from "./syllabusHours";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");

describe("syllabus hours i18n", () => {
  it("localizes path labels and weekly plan under pt-BR", () => {
    expect(pathHoursLabel(null, "pt-BR")).toMatch(/trilha|caminho|cert/i);
    expect(pathHoursLabel(null, "pt-BR")).not.toMatch(/Path track/);
    expect(pathHoursLabel("logic_only", "pt-BR")).toMatch(/lógica|logica|caminho/i);
    expect(pathHoursLabel("riscv", "en")).toMatch(/riscv path/i);

    const sum = syllabusSummary([], "riscv", "pt-BR");
    expect(sum.pathLabel).toMatch(/RISC-V|caminho/i);
    expect(sum.pathLabel).not.toMatch(/internal after cert/);

    const weeks = weeklySyllabusPlan([], "pt-BR");
    expect(weeks[0]!.title.toLowerCase()).toMatch(/boolean|porta/);
    expect(weeks[0]!.focus.toLowerCase()).toMatch(/vivas|verdades|mux/);
    expect(weeks[2]!.title.toLowerCase()).toMatch(/sequencial|timing/);
    expect(weeklySyllabusPlan([], "en")[0]!.title).toMatch(/Boolean \+ gates/);

    // call sites pass locale
    expect(app + home).toMatch(/syllabusSummary\([\s\S]*?localeId\(\)/);
    expect(app + home).toMatch(/weeklySyllabusPlan\([\s\S]*?localeId\(\)/);
    expect(app).toMatch(/pathHoursLabel\([\s\S]*?localeId\(\)/);
  });
});
