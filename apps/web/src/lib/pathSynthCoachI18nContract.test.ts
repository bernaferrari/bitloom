import { describe, expect, it } from "vitest";
import { buildPathSynthSnap } from "./pathSynthCoach";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("path-synth coach i18n", () => {
  it("pt-BR exit-ticket cases connect ALU · timing · hazard", () => {
    const alu = buildPathSynthSnap("alu_select", "pt-BR");
    expect(alu.title).toMatch(/ALU|Select/i);
    expect(alu.prompt.toLowerCase()).toMatch(/xor|or|op|fios|wires/);
    expect(alu.model.toLowerCase()).toMatch(/mux|decode|faixa|lane/);
    expect(alu.checklist.some((c) => /mux|select|op/i.test(c))).toBe(true);
    const tim = buildPathSynthSnap("setup_period", "pt-BR");
    expect(tim.blurb.toLowerCase()).toMatch(/clock|borda|timing|perdo/);
    expect(tim.model.toLowerCase()).toMatch(/setup|hold|período|periodo|borda/);
    const pipe = buildPathSynthSnap("load_use", "pt-BR");
    expect(pipe.blurb.toLowerCase()).toMatch(/encaminhamento|forwarding|mágica|magica|estrutur/);
    expect(pipe.model.toLowerCase()).toMatch(/load|mem|ex|bolha|stall/);
    const en = buildPathSynthSnap("alu_select", "en");
    expect(en.blurb).toMatch(/Datapath reuse/i);
  });

  it("dock passes locale into path-synth builder", () => {
    expect(dock).toContain("buildPathSynthSnap(synId(), localeId())");
  });
});
