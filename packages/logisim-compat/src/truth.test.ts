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

  it("matches the non-inverting buffer truth table after import", () => {
    const fixture = LOGISIM_CORPUS.find((entry) => entry.id === "buffer-truth");
    expect(fixture?.truth?.length).toBe(3);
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

  it("reads the programmed 4-word ROM contents after import", () => {
    const fixture = LOGISIM_CORPUS.find((entry) => entry.id === "rom4-truth");
    expect(fixture?.truth?.length).toBe(5);
    if (!fixture?.truth) return;
    const parsed = parseLogisimProject(fixture.xml);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(runImportedTruth(parsed.project, fixture.truth)).toEqual({ ok: true });
    // The X address rule must actually bind: a corrupted vector fails.
    const corrupted = runImportedTruth(parsed.project, [
      { inputs: { A1: "X", A0: "1" }, outputs: { Y: "1" } },
    ]);
    expect(corrupted.ok).toBe(false);
  });

  it("reads the programmed 4-word PLA table after import and fails closed on exotic widths", () => {
    const fixture = LOGISIM_CORPUS.find((entry) => entry.id === "pla-truth");
    expect(fixture?.truth?.length).toBe(5);
    if (!fixture?.truth) return;
    const parsed = parseLogisimProject(fixture.xml);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(runImportedTruth(parsed.project, fixture.truth)).toEqual({ ok: true });
    // The X address rule must actually bind: a corrupted vector fails.
    const corrupted = runImportedTruth(parsed.project, [
      { inputs: { A1: "X", A0: "1" }, outputs: { Y: "1" } },
    ]);
    expect(corrupted.ok).toBe(false);
    // The scalar subset is exactly two input bits: a 4-input PLA stays
    // unsupported, blocks simulation, and never fabricates a table.
    const exotic = LOGISIM_CORPUS.find((entry) => entry.id === "pla-exotic-width");
    expect(exotic).toBeTruthy();
    if (!exotic) return;
    const blocked = parseLogisimProject(exotic.xml);
    expect(blocked.ok).toBe(true);
    if (!blocked.ok) return;
    const plas = blocked.project.circuits[0]!.components;
    expect(plas.length).toBe(1);
    expect(plas[0]!.mapping.classification).toBe("unsupported");
    expect(runImportedTruth(blocked.project, [])).not.toEqual({ ok: true });
  });

  it("writes, reads, and poisons RAM8 cells across timing steps", () => {
    const fixture = LOGISIM_CORPUS.find((entry) => entry.id === "ram8-timing");
    expect(fixture?.timing?.length).toBe(9);
    if (!fixture?.timing) return;
    const parsed = parseLogisimProject(fixture.xml);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(runImportedTiming(parsed.project, fixture.timing)).toEqual({ ok: true });
    // The poisoned-cell rule must bind: claiming the cell held 0 fails.
    const corrupted = runImportedTiming(parsed.project, [
      { inputs: { A2: "1", A1: "0", A0: "1", WE: "1", D: "X" }, outputs: { Q: "X" } },
      { inputs: { A2: "1", A1: "0", A0: "1", WE: "0", D: "0" }, outputs: { Q: "0" } },
    ]);
    expect(corrupted.ok).toBe(false);
  });

  it("counts clock rises with saturation at 3 after import", () => {
    const fixture = LOGISIM_CORPUS.find((entry) => entry.id === "counter-timing");
    expect(fixture?.timing?.length).toBe(10);
    if (!fixture?.timing) return;
    const parsed = parseLogisimProject(fixture.xml);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(runImportedTiming(parsed.project, fixture.timing)).toEqual({ ok: true });
    // Saturation must bind: wrapping to 0 after 3 would fail this vector.
    const corrupted = runImportedTiming(parsed.project, [
      { inputs: { CLK: "1" }, outputs: { Q0: "0", Q1: "0" } },
      { inputs: { CLK: "0" }, outputs: { Q0: "0", Q1: "0" } },
      { inputs: { CLK: "1" }, outputs: { Q0: "1", Q1: "0" } },
      { inputs: { CLK: "0" }, outputs: { Q0: "1", Q1: "0" } },
      { inputs: { CLK: "1" }, outputs: { Q0: "0", Q1: "1" } },
      { inputs: { CLK: "0" }, outputs: { Q0: "0", Q1: "1" } },
      { inputs: { CLK: "1" }, outputs: { Q0: "1", Q1: "1" } },
      { inputs: { CLK: "0" }, outputs: { Q0: "1", Q1: "1" } },
      { inputs: { CLK: "1" }, outputs: { Q0: "0", Q1: "0" } },
    ]);
    expect(corrupted.ok).toBe(false);
  });

  it("shifts serial data left through the 4-bit register", () => {
    const fixture = LOGISIM_CORPUS.find((entry) => entry.id === "shiftreg-timing");
    expect(fixture?.timing?.length).toBe(10);
    if (!fixture?.timing) return;
    const parsed = parseLogisimProject(fixture.xml);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(runImportedTiming(parsed.project, fixture.timing)).toEqual({ ok: true });
    // X serial data must taint exactly Q0, not the shifted bits.
    const corrupted = runImportedTiming(parsed.project, [
      { inputs: { D: "1", CLK: "1" }, outputs: { Q0: "1", Q1: "0", Q2: "0", Q3: "0" } },
      { inputs: { D: "0", CLK: "0" }, outputs: { Q0: "1", Q1: "0", Q2: "0", Q3: "0" } },
      { inputs: { D: "X", CLK: "1" }, outputs: { Q0: "X", Q1: "X", Q2: "0", Q3: "0" } },
    ]);
    expect(corrupted.ok).toBe(false);
  });

  it("runs a JK flip-flop through hold, set, reset, toggle, and X-clock steps", () => {
    const fixture = LOGISIM_CORPUS.find((entry) => entry.id === "jkff-timing");
    expect(fixture?.timing?.length).toBe(13);
    if (!fixture?.timing) return;
    const parsed = parseLogisimProject(fixture.xml);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(runImportedTiming(parsed.project, fixture.timing)).toEqual({ ok: true });
    // The distinguishing JK behavior: an X clock must NOT fire the armed
    // toggle (step 7 would read 1 if the edge fired while Q=0).
    const firedOnXClock = runImportedTiming(parsed.project, [
      { inputs: { J: "1", K: "1", CLK: "0" }, outputs: { Q: "0" } },
      { inputs: { J: "1", K: "1", CLK: "X" }, outputs: { Q: "1" } },
    ]);
    expect(firedOnXClock.ok).toBe(false);
  });

  it("resolves the forbidden SR pair to X and lets a known control dominate", () => {
    const fixture = LOGISIM_CORPUS.find((entry) => entry.id === "sr-timing");
    expect(fixture?.timing?.length).toBe(8);
    if (!fixture?.timing) return;
    const parsed = parseLogisimProject(fixture.xml);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(runImportedTiming(parsed.project, fixture.timing)).toEqual({ ok: true });
    // S=R=1 must never silently last-win to 0 or 1.
    const lastWins = runImportedTiming(parsed.project, [
      { inputs: { S: "0", R: "0" }, outputs: { Q: "0" } },
      { inputs: { S: "1", R: "1" }, outputs: { Q: "1" } },
    ]);
    expect(lastWins.ok).toBe(false);
  });

  it("drives a button like an input pin and reads it back through the LED", () => {
    const fixture = LOGISIM_CORPUS.find((entry) => entry.id === "button-truth");
    expect(fixture?.truth?.length).toBe(3);
    if (!fixture?.truth) return;
    const parsed = parseLogisimProject(fixture.xml);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(runImportedTruth(parsed.project, fixture.truth)).toEqual({ ok: true });
  });

  it("keeps the hex digit display attached to the net without letting it drive", () => {
    const fixture = LOGISIM_CORPUS.find((entry) => entry.id === "hexdigit-truth");
    expect(fixture?.truth?.length).toBe(3);
    if (!fixture?.truth) return;
    const parsed = parseLogisimProject(fixture.xml);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(runImportedTruth(parsed.project, fixture.truth)).toEqual({ ok: true });
  });

  it("aliases same-label tunnels into one net and fails closed on width mismatch", () => {
    const fixture = LOGISIM_CORPUS.find((entry) => entry.id === "tunnel-truth");
    expect(fixture?.truth?.length).toBe(3);
    if (!fixture?.truth) return;
    const parsed = parseLogisimProject(fixture.xml);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(runImportedTruth(parsed.project, fixture.truth)).toEqual({ ok: true });

    const mismatched = LOGISIM_CORPUS.find((entry) => entry.id === "tunnel-width-mismatch");
    expect(mismatched).toBeTruthy();
    if (!mismatched) return;
    const blocked = parseLogisimProject(mismatched.xml);
    expect(blocked.ok).toBe(true);
    if (!blocked.ok) return;
    const tunnels = blocked.project.circuits[0]!.components;
    expect(tunnels.length).toBe(2);
    for (const tunnel of tunnels) {
      expect(tunnel.mapping.classification).toBe("unsupported");
    }
    // An unsupported tunnel blocks simulation and export entirely.
    expect(runImportedTruth(blocked.project, [])).not.toEqual({ ok: true });
  });

  it("does not invent truth for unsupported corpus fixtures", () => {
    for (const id of ["bus-and-splitter", "sequential-memory", "opaque-construct"] as const) {
      const fixture = LOGISIM_CORPUS.find((entry) => entry.id === id);
      expect(fixture?.truth, id).toBeUndefined();
      expect(fixture?.timing, id).toBeUndefined();
    }
  });
});
