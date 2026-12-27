import { expect, it, vi } from "vitest";
import { buildHalfAdder } from "../game/examples";
import { Engine } from "../sim/engine";
import { computeTruthTable } from "./truthTable";

it("reorders displayed terminals without running another vector or compiling", () => {
  const p = buildHalfAdder();
  const main = p.circuits[p.main]!;
  const initial = computeTruthTable(p, p.main);
  if ("error" in initial) throw Error(initial.error);
  const compile = vi.spyOn(Engine.prototype, "compile");
  const setInput = vi.spyOn(Engine.prototype, "setInput");
  try {
    const parts = main.parts.map((part) => ({ ...part, y: -part.y }));
    const moved = { ...p, circuits: { ...p.circuits, [p.main]: { ...main, parts } } };
    const next = computeTruthTable(moved, p.main);
    if ("error" in next) throw Error(next.error);
    expect(next.inputs.map((i) => i.label)).toEqual(["B", "A"]);
    expect(next.outputs.map((o) => o.label)).toEqual(["Carry", "Sum"]);
    expect(next.rows.map((r) => r.outs.map((o) => o.v))).toEqual([
      [0, 0],
      [0, 1],
      [0, 1],
      [1, 0],
    ]);
    expect(compile).not.toHaveBeenCalled();
    expect(setInput).not.toHaveBeenCalled();
  } finally {
    compile.mockRestore();
    setInput.mockRestore();
  }
});

it("does not cache a partial table if propagation stopped mid-row", () => {
  const p = buildHalfAdder();
  const input = vi.spyOn(Engine.prototype, "setInput").mockImplementationOnce(function (
    this: Engine,
  ) {
    this.settleFailure = "budget";
  });
  try {
    expect(computeTruthTable(p, p.main)).toEqual({ error: "diag.budget" });
  } finally {
    input.mockRestore();
  }
  expect(computeTruthTable(p, p.main)).toHaveProperty("rows");
});
