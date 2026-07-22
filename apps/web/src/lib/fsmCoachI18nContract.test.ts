import { describe, expect, it } from "vitest";
import { buildFsmSnap, stepFsm, fsmTitle } from "./fsmCoach";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("fsm coach i18n", () => {
  it("pt-BR machines teach state-as-memory", () => {
    const door = buildFsmSnap({
      machine: "door",
      stateId: "S0",
      input: "1",
      lastY: "0",
      trace: [],
      locale: "pt-BR",
    });
    expect(door.title).toMatch(/Porta|padrão|101/);
    expect(door.whyState.toLowerCase()).toMatch(/estado|vimos|portas/);
    const step = stepFsm("door", "S0", "1", "pt-BR");
    expect(step.note.toLowerCase()).toMatch(/lembrado|1|combinacional|esquece/);
    const meal = buildFsmSnap({
      machine: "seq10",
      stateId: "S1",
      input: "0",
      lastY: "1",
      trace: [],
      locale: "pt-BR",
    });
    expect(meal.whyState.toLowerCase()).toMatch(/mealy|moore|estado/);
    expect(fsmTitle("traffic", "pt-BR")).toMatch(/semáforo|semaforo|Fases/);
    const en = buildFsmSnap({
      machine: "toggle",
      stateId: "Q0",
      input: "1",
      lastY: "0",
      trace: [],
      locale: "en",
    });
    expect(en.whyState).toMatch(/next Q/i);
  });

  it("dock passes locale into fsm builders", () => {
    expect(dock).toMatch(/locale:\s*localeId\(\)/);
    expect(dock).toContain("stepFsm(m, prev, inp, localeId())");
    expect(dock).toContain("buildFsmSnap({");
  });
});
