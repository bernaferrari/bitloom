import { planCircuit } from "../view3d/build3d";
import { describe, expect, it } from "vitest";
import { Engine } from "../sim/engine";
import { partGeom } from "./library";
import type { Part, Project } from "./types";
import { buildGateCircuit } from "./gateCircuit";

function fixture(kind: string, bits = 1, inputs = 2): Project {
  const gate: Part = { id: "gate", kind, x: 10, y: 0, rot: 0, props: { bits, inputs } };
  const pins = partGeom(gate, { circuits: {} } as Project).pins.filter(pin => pin.dir === "in");
  return { id: "p", main: "main", name: "Gate", updatedAt: 0, circuits: { main: { id: "main", name: "Main", notes: [],
    parts: [gate, ...pins.map((_, i): Part => ({ id: `src${i}`, kind: "number", x: 0, y: i * 6, rot: 0, props: { bits } }))],
    wires: pins.map((pin, i) => ({ id: `w${i}`, from: { part: `src${i}`, pin: "o" }, to: { part: "gate", pin: pin.id } })) } } };
}

describe("editable gate implementations", () => {
  it.each(["and", "or", "not", "buf", "nand", "nor", "xor", "xnor"])("preserves %s, including buses, n-ary parity and floating inputs", kind => {
    for (const bits of [1, 8, 32]) for (const count of [2, 3, 8]) for (const negate of [0, 1, 2, 255]) {
      const source = fixture(kind, bits, count), original = source.circuits.main!.parts[0]!;
      if (!["not", "buf"].includes(kind)) original.props.negate = negate;
      const circuit = buildGateCircuit(original, source, "inner")!;
      const converted = structuredClone(source); converted.circuits.inner = circuit;
      converted.circuits.main!.parts[0] = { ...original, kind: "chip", props: { circuit: "inner" } };
      const n = partGeom(original, source).pins.filter(pin => pin.dir === "in").length;
      const patterns = n <= 3 ? Array.from({ length: 3 ** n }, (_, i) => Array.from({ length: n }, (_, pin) => Math.floor(i / 3 ** pin) % 3))
        : [Array(n).fill(0), Array(n).fill(1), Array.from({ length: n }, (_, i) => i % 2), Array.from({ length: n }, (_, i) => i === 0 ? 2 : 1)];
      for (const values of patterns) {
        const engines = [source, converted].map(project => {
          const copy = structuredClone(project);
          copy.circuits.main!.wires = copy.circuits.main!.wires.filter((_, i) => values[i] !== 2);
          const engine = new Engine(); engine.compile(copy, "main");
          values.forEach((v, i) => engine.setInput(`src${i}`, v === 1 ? 0xa5a5a5a5 : 0));
          return engine;
        });
        expect(engines[1]!.value(engines[1]!.netAt("gate", "o", "out"), bits)).toEqual(engines[0]!.value(engines[0]!.netAt("gate", "o", "out"), bits));
      }
    }
  });
});

it.each(["xor", "xnor"])("keeps independent %s wires apart and bridges every crossing", kind => {
  const project = fixture(kind), part = project.circuits.main!.parts[0]!;
  const circuit = buildGateCircuit(part, project, "inner")!;
  project.circuits.inner = circuit;
  const plan = planCircuit(circuit, project);
  expect(plan.hops.length).toBeGreaterThan(0);
  const segments = circuit.wires.flatMap(wire => {
    const points = plan.routes.get(wire.id)!;
    return points.slice(1).map((b, i) => ({ a: points[i]!, b, wire: wire.id, src: wire.from.part + ":" + wire.from.pin }));
  });
  for (const a of segments) for (const b of segments) {
    if (a.src === b.src) continue;
    const horizontal = a.a.y === a.b.y && b.a.y === b.b.y && a.a.y === b.a.y;
    const vertical = a.a.x === a.b.x && b.a.x === b.b.x && a.a.x === b.a.x;
    if (horizontal || vertical) {
      const axis = horizontal ? "x" : "y";
      const overlap = Math.min(Math.max(a.a[axis], a.b[axis]), Math.max(b.a[axis], b.b[axis])) - Math.max(Math.min(a.a[axis], a.b[axis]), Math.min(b.a[axis], b.b[axis]));
      expect(overlap, `${a.wire} and ${b.wire} share a run`).toBeLessThanOrEqual(0);
    }
    if (a.a.y !== a.b.y || b.a.x !== b.b.x) continue;
    const x = b.a.x, y = a.a.y;
    if (x > Math.min(a.a.x, a.b.x) && x < Math.max(a.a.x, a.b.x) && y > Math.min(b.a.y, b.b.y) && y < Math.max(b.a.y, b.b.y))
      expect(plan.hops.some(hop => hop.over === a.wire && hop.x === x && hop.y === y)).toBe(true);
  }
});
