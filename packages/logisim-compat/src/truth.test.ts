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

  it("splits a 4-bit bus into per-bit legs after import", () => {
    const fixture = LOGISIM_CORPUS.find((entry) => entry.id === "splitter-bit-split");
    expect(fixture?.truth?.length).toBe(3);
    if (!fixture?.truth) return;
    const parsed = parseLogisimProject(fixture.xml);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(runImportedTruth(parsed.project, fixture.truth)).toEqual({ ok: true });
    // An X on one trunk bit must taint exactly its own leg, not the others.
    const corrupted = runImportedTruth(parsed.project, [
      {
        inputs: { B0: "X", B1: "1", B2: "0", B3: "1" },
        outputs: { Y0: "X", Y1: "X", Y2: "0", Y3: "1" },
      },
    ]);
    expect(corrupted.ok).toBe(false);
  });

  it("extends 4 bits to 8 with zero and sign fill after import", () => {
    const fixture = LOGISIM_CORPUS.find((entry) => entry.id === "bit-extender-zero-sign");
    expect(fixture?.truth?.length).toBe(3);
    if (!fixture?.truth) return;
    const parsed = parseLogisimProject(fixture.xml);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(runImportedTruth(parsed.project, fixture.truth)).toEqual({ ok: true });
    // Zero extension is a constant: an X sign bit must not taint Z4.
    const corrupted = runImportedTruth(parsed.project, [
      {
        inputs: { A0: "0", A1: "1", A2: "0", A3: "X" },
        outputs: { Z3: "X", Z4: "X", S3: "X", S4: "X" },
      },
    ]);
    expect(corrupted.ok).toBe(false);
  });

  it("does not invent truth for unsupported corpus fixtures", () => {
    for (const id of ["bus-and-splitter", "sequential-memory", "opaque-construct"] as const) {
      const fixture = LOGISIM_CORPUS.find((entry) => entry.id === id);
      expect(fixture?.truth, id).toBeUndefined();
      expect(fixture?.timing, id).toBeUndefined();
    }
  });
});
