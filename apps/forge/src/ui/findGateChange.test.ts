import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { exportCirc } from "../interop/logisim/export";
import { importCirc } from "../interop/logisim/import";
import { findPin } from "../model/geometry";
import { findGateChange, replaceGate } from "./findGateChange";
import { computeTruthTable } from "./truthTable";

const xml = readFileSync(new URL("../../../../docs/examples/light.circ", import.meta.url), "utf8");
function example() {
  const { project, report } = importCirc(xml);
  expect(report.errors).toEqual([]);
  const circuit = project.circuits[project.main]!;
  const gate = circuit.parts.find((p) => p.kind === "xor")!;
  const lamp = circuit.parts.find((p) => p.kind === "led")!;
  return { project, circuit, gate, lamp };
}

describe("change one truth table result", () => {
  it("keeps the lamp facing the gate and round-trips the proposed correction", () => {
    const { project, circuit, gate, lamp } = example();
    const input = findPin(lamp, "i", project)!;
    expect(input.side).toBe("l");
    expect(input.pos.y).toBe(findPin(gate, "o", project)!.pos.y);
    const change = findGateChange(project, 3, 0)!;
    expect(change.after.kind).toBe("or");
    expect(gate.kind).toBe("xor");
    const next = replaceGate(circuit, change);
    expect(next.wires).toBe(circuit.wires);
    const exported = exportCirc({ ...project, circuits: { [project.main]: next } });
    expect(exported.report.errors).toEqual([]);
    const copy = importCirc(exported.xml);
    expect(copy.report.errors).toEqual([]);
    const table = computeTruthTable(copy.project, copy.project.main);
    if ("error" in table) throw Error(table.error);
    expect(table.rows.map((row) => row.outs[0]!.v)).toEqual([0, 1, 1, 1]);
  });

  it("refuses a swap that would also change another output", () => {
    const { project, circuit, lamp, gate } = example();
    circuit.parts.push({ ...lamp, id: "other", y: 34 });
    circuit.wires.push({
      id: "fan",
      from: { part: gate.id, pin: "o" },
      to: { part: "other", pin: "i" },
    });
    expect(findGateChange(project, 3, 0)).toBeNull();
  });

  it("skips locked, restricted, disconnected and impossible edits", () => {
    const { project, circuit, gate } = example();
    expect(findGateChange(project, 1, 0)).toBeNull();
    expect(findGateChange({ ...project, levelId: "half" }, 3, 0)).toBeNull();
    expect(findGateChange({ ...project, workshop: true }, 3, 0)).toBeNull();
    gate.locked = true;
    expect(findGateChange(project, 3, 0)).toBeNull();
    gate.locked = false;
    circuit.wires = circuit.wires.filter((w) => w.from.part !== gate.id);
    expect(findGateChange(project, 3, 0)).toBeNull();
  });
});
