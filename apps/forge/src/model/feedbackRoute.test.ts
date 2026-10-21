import { describe, expect, it } from "vitest";
import { buildScene } from "../canvas/scene";
import { planCircuit, previewRoute, pinsOf } from "../view3d/build3d";
import { partBounds, placedPins, routeCircuit } from "./geometry";
import { wireDraftPoints } from "./wireDraftRoute";
import type { Project, Rot, Vec } from "./types";

function fixture(rot: Rot, input: string): Project {
  return { id: "feedback", name: "Feedback", main: "c", updatedAt: 0, circuits: { c: {
    id: "c", name: "Main", notes: [], parts: [{ id: "gate", kind: "and", x: 10, y: 7, rot, props: { inputs: 2, bits: 1 } }],
    wires: [{ id: "loop", from: { part: "gate", pin: "o" }, to: { part: "gate", pin: input } }],
  } } };
}

describe("feedback wires respect their component body", () => {
  for (const rot of [0, 1, 2, 3] as const) for (const input of ["i0", "i1"]) it(`routes AND rotation ${rot}, ${input}, consistently in every view and drag direction`, () => {
    const project = fixture(rot, input), circuit = project.circuits.c!, part = circuit.parts[0]!;
    const body = partBounds(part, project), pins = placedPins(part, project);
    const output = pins.find(pin => pin.spec.id === "o")!, target = pins.find(pin => pin.spec.id === input)!;
    const expected = routeCircuit(circuit, project).get("loop")!;
    expect(expected[0]).toEqual(output.pos); expect(expected.at(-1)).toEqual(target.pos);
    expect(expected.length).toBeGreaterThanOrEqual(6);
    // Independently sample every segment, not just its corners: the old shortcut had
    // exterior corners but a long horizontal segment right through the gate's interior.
    for (let i = 1; i < expected.length; i++) {
      const a = expected[i - 1]!, b = expected[i]!;
      expect(a.x === b.x || a.y === b.y).toBe(true);
      for (let step = 1; step < 100; step++) {
        const x = a.x + (b.x - a.x) * step / 100, y = a.y + (b.y - a.y) * step / 100;
        expect(x > body.x && x < body.x + body.w && y > body.y && y < body.y + body.h).toBe(false);
      }
    }
    expect(buildScene(circuit, project).wireById.get("loop")!.pts).toEqual(expected);
    expect(planCircuit(circuit, project).routes.get("loop")).toEqual(expected);
    expect(wireDraftPoints(output, target.pos, target, body)).toEqual(expected);
    expect(wireDraftPoints(target, output.pos, output, body)).toEqual(expected);
    const picks = pinsOf(circuit, project), out = picks.find(pin => pin.pin === "o")!, incoming = picks.find(pin => pin.pin === input)!;
    expect(previewRoute(out, incoming, target.pos, body)).toEqual(expected);
    expect(previewRoute(incoming, out, output.pos, body)).toEqual(expected);
    // Old documents may contain the previously generated shortcut. Repair it for
    // display without mutating their stored waypoints; preserve good manual routing.
    circuit.wires[0]!.via = [{ x: output.pos.x + output.dir.x, y: output.pos.y + output.dir.y }, { x: target.pos.x + target.dir.x, y: target.pos.y + target.dir.y }];
    const before = JSON.stringify(project);
    expect(routeCircuit(circuit, project).get("loop")).toEqual(expected);
    expect(JSON.stringify(project)).toBe(before);
    const manual: Vec[] = expected.slice(1, -1);
    circuit.wires[0]!.via = manual;
    const restored = JSON.parse(JSON.stringify(project)) as Project;
    expect(routeCircuit(restored.circuits.c!, restored).get("loop")).toEqual(expected);
  });
});
