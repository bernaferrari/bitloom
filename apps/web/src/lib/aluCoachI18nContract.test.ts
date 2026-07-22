import { describe, expect, it } from "vitest";
import { buildAluSnap } from "./aluCoach";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("alu coach i18n", () => {
  it("pt-BR lanes teach OP as mux select", () => {
    const xor = buildAluSnap(1, 0, 0, "pt-BR");
    expect(xor.title).toMatch(/ALU|fatia|bit/i);
    expect(xor.blurb.toLowerCase()).toMatch(/xor|paridade|faixa/);
    const add = buildAluSnap(1, 1, 3, "pt-BR");
    expect(add.blurb.toLowerCase()).toMatch(/add|soma|carry|ripple/);
    expect(add.formula).toMatch(/Cout|half-add|faixa/);
    const en = buildAluSnap(0, 0, 1, "en");
    expect(en.blurb).toMatch(/OR lane/i);
  });

  it("dock passes locale into ALU builder", () => {
    expect(dock).toContain("buildAluSnap(aluA(), aluB(), aluOp(), localeId())");
  });
});
