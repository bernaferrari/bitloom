import { describe, expect, it } from "vitest";
import { buildPipeSnapshot, pipeCpiEstimate, pipeHazardLabel } from "./pipeCoach";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("pipe coach i18n", () => {
  it("pt-BR hazard blurbs teach stalls/forwarding", () => {
    const rawOff = buildPipeSnapshot("alu_raw", false, "pt-BR");
    expect(rawOff.blurb.toLowerCase()).toMatch(/encaminhamento|forwarding|pausa|stall|wb/);
    expect(rawOff.fix.toLowerCase()).toMatch(/encaminhamento|forwarding|scoreboard|pausa/);
    const rawOn = buildPipeSnapshot("alu_raw", true, "pt-BR");
    expect(rawOn.blurb.toLowerCase()).toMatch(/bolha|encaminhamento|forwarding|raw/);
    const load = buildPipeSnapshot("load_use", true, "pt-BR");
    expect(load.blurb.toLowerCase()).toMatch(/load-use|mem|stall/);
    const br = buildPipeSnapshot("branch", false, "pt-BR");
    expect(br.blurb.toLowerCase()).toMatch(/controle|pipe|stall/);
    const en = buildPipeSnapshot("alu_raw", true, "en");
    expect(en.blurb).toMatch(/forwarding delivers/i);
  });

  it("CPI and hazard labels localize", () => {
    expect(pipeCpiEstimate(0, 5, "pt-BR").blurb).toMatch(/cheio|bolhas/);
    expect(pipeCpiEstimate(2, 5, "pt-BR").blurb).toMatch(/bolha|stall|slots/);
    expect(pipeHazardLabel("none", "pt-BR")).toMatch(/nenhum/);
    expect(pipeHazardLabel("control", "pt-BR")).toMatch(/controle/);
  });

  it("dock passes locale into pipe snapshot builder", () => {
    expect(dock).toMatch(/buildPipeSnapshot\(/);
    expect(dock).toMatch(/localeId\(\)/);
    expect(dock).toContain("buildPipeSnapshot(pipeScenario(), pipeForward(), localeId())");
  });
});
