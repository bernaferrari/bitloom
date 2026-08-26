import { describe, expect, it } from "vitest";
import { LOGISIM_CORPUS } from "./corpus";
import { parseLogisimProject } from "./project";
import { runImportedTiming, runImportedTruth } from "./truth";

describe("imported circuit truth and timing vectors", () => {
  it("matches the inverter truth table after import", () => {
    const fixture = LOGISIM_CORPUS.find((entry) => entry.id === "inverter-truth");
    expect(fixture?.truth?.length).toBe(2);
    if (!fixture?.truth) return;
    const parsed = parseLogisimProject(fixture.xml);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(runImportedTruth(parsed.project, fixture.truth)).toEqual({ ok: true });
  });

  it("matches the AND truth table after import", () => {
    const fixture = LOGISIM_CORPUS.find((entry) => entry.id === "and-truth");
    expect(fixture?.truth?.length).toBe(4);
    if (!fixture?.truth) return;
    const parsed = parseLogisimProject(fixture.xml);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(runImportedTruth(parsed.project, fixture.truth)).toEqual({ ok: true });
  });

  it("samples a register on the rising clock edge", () => {
    const fixture = LOGISIM_CORPUS.find((entry) => entry.id === "register-timing");
    expect(fixture?.timing?.length).toBe(5);
    if (!fixture?.timing) return;
    const parsed = parseLogisimProject(fixture.xml);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(runImportedTiming(parsed.project, fixture.timing)).toEqual({ ok: true });
  });

  it("fails closed when a mapped output does not match the vector", () => {
    const fixture = LOGISIM_CORPUS.find((entry) => entry.id === "inverter-truth");
    if (!fixture) return;
    const parsed = parseLogisimProject(fixture.xml);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    const result = runImportedTruth(parsed.project, [{ inputs: { A: "0" }, outputs: { Y: "0" } }]);
    expect(result.ok).toBe(false);
  });

  it("does not invent truth for unsupported corpus fixtures", () => {
    for (const id of ["bus-and-splitter", "sequential-memory", "opaque-construct"] as const) {
      const fixture = LOGISIM_CORPUS.find((entry) => entry.id === id);
      expect(fixture?.truth, id).toBeUndefined();
      expect(fixture?.timing, id).toBeUndefined();
    }
  });
});
