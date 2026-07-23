import { describe, expect, it } from "vitest";
import { buildSetupHoldSnap } from "./setupHoldCoach";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("setup/hold coach i18n", () => {
  it("pt-BR blurbs teach capture window in Portuguese", () => {
    const idle = buildSetupHoldSnap("idle", "pt-BR");
    expect(idle.blurb.toLowerCase()).toMatch(/clk|borda|mantém|mantem/);
    expect(idle.contract).toMatch(/estável|estavel|t_su/);
    const hold = buildSetupHoldSnap("hold_fail", "pt-BR");
    expect(hold.blurb.toLowerCase()).toMatch(/hold|metastab|lixo/);
    expect(hold.takeaway.toLowerCase()).toMatch(/atraso|lançamento|lancamento/);
    const setup = buildSetupHoldSnap("setup_fail", "pt-BR");
    expect(setup.blurb.toLowerCase()).toMatch(/setup|borda|confiança|confianca/);
    const en = buildSetupHoldSnap("at_edge", "en");
    expect(en.blurb).toMatch(/samples D=1/i);
  });

  it("dock localizes contract line and passes locale", () => {
    expect(dock).toMatch(/faceLiving\(suSnap\(\)!\.contract/);
    expect(dock).toMatch(/buildSetupHoldSnap\(/);
    expect(dock).toMatch(/localeId\(\)/);
    expect(dock).toMatch(/coach\.ok|coach\.fail/);
  });
});
