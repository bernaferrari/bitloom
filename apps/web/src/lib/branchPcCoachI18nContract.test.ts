import { describe, expect, it } from "vitest";
import { buildBranchPcSnap } from "./branchPcCoach";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("branch-PC coach i18n", () => {
  it("pt-BR formulas and blurbs teach next-PC mux", () => {
    const taken = buildBranchPcSnap({ pc: 0x100, tgt: 0x200, taken: true, locale: "pt-BR" });
    expect(taken.formula).toMatch(/TGT|tomado/);
    expect(taken.blurb.toLowerCase()).toMatch(/controle|fetch|bolha|redirect/);
    const fall = buildBranchPcSnap({ pc: 0x100, tgt: 0x200, taken: false, locale: "pt-BR" });
    expect(fall.formula).toMatch(/PC\+4|sequencial/);
    expect(fall.blurb.toLowerCase()).toMatch(/sequencial|fall|branch/);
    const en = buildBranchPcSnap({ pc: 0, tgt: 4, taken: true, locale: "en" });
    expect(en.formula).toMatch(/taken/);
  });

  it("dock passes locale into branch-PC builder", () => {
    expect(dock).toMatch(/buildBranchPcSnap\(\{[^}]*locale:\s*localeId\(\)/);
  });
});
