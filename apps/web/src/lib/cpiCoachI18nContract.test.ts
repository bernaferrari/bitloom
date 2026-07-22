import { describe, expect, it } from "vitest";
import { buildCpiSnap } from "./cpiCoach";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("cpi coach i18n", () => {
  it("pt-BR scenarios teach stalls→CPI", () => {
    const ideal = buildCpiSnap("ideal", "pt-BR");
    expect(ideal.blurb.toLowerCase()).toMatch(/hazard|cpi|pipe/);
    expect(ideal.formula).toMatch(/ciclos\/inst|cycles\/inst/);
    const load = buildCpiSnap("load_use", "pt-BR");
    expect(load.blurb.toLowerCase()).toMatch(/load-use|bolha|stall/);
    expect(load.mitigation.toLowerCase()).toMatch(/interlock|forwarding|compilador|compiler/);
    const br = buildCpiSnap("branch_mispred", "pt-BR");
    expect(br.blurb.toLowerCase()).toMatch(/mispredict|cpi|ciclo/);
    const mixed = buildCpiSnap("mixed", "pt-BR");
    expect(mixed.blurb.toLowerCase()).toMatch(/stalls\/insts|desempenho|performance/);
    const en = buildCpiSnap("ideal", "en");
    expect(en.blurb).toMatch(/No hazards/i);
  });

  it("dock passes locale into cpi builder", () => {
    expect(dock).toContain("buildCpiSnap(cpiScenario(), localeId())");
  });
});
