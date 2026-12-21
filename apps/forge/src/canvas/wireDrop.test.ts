import { describe, expect, it } from "vitest";
import { buildHalfAdder } from "../game/examples";
import { buildScene } from "./scene";
import { freePortOnBody } from "./wireDrop";

function board(connected = 0, rotated = false) {
  const project = buildHalfAdder();
  const circuit = project.circuits[project.main]!;
  const xor = circuit.parts.find((part) => part.kind === "xor")!;
  const switches = circuit.parts.filter((part) => part.kind === "switch");
  circuit.wires = circuit.wires.filter((wire) => wire.to.part === xor.id).slice(0, connected);
  if (rotated) xor.rot = 1;
  const scene = buildScene(circuit, project);
  const gate = scene.partById.get(xor.id)!;
  const start = scene.pinByKey.get(switches[1]!.id + ":o")!;
  const center = { x: (gate.x0 + gate.x1) / 2, y: (gate.y0 + gate.y1) / 2 };
  return { scene, gate, start, center };
}

describe("whole-part wire drops", () => {
  it.each([false, true])("uses the closest physical input (rotated %s)", (rotated) => {
    const { scene, gate, start, center } = board(0, rotated);
    for (const pin of gate.pins.filter((p) => p.spec.dir === "in")) {
      const point = { x: (center.x + pin.pos.x) / 2, y: (center.y + pin.pos.y) / 2 };
      expect(freePortOnBody(scene, start, point)).toBe(pin);
    }
  });

  it("skips an occupied pad and leaves a full gate untouched", () => {
    const { scene, start, center } = board(1);
    expect(freePortOnBody(scene, start, center)?.spec.id).toBe("i1");
    const full = board(2);
    expect(freePortOnBody(full.scene, full.start, full.center)).toBeNull();
  });

  it("supports reverse wiring to a switch and never infers a replacement", () => {
    const { scene, gate, start } = board(1);
    const body = scene.partById.get(start.part)!;
    const point = { x: body.x0 + 1, y: body.y0 + 1 };
    expect(freePortOnBody(scene, scene.pinByKey.get(gate.part.id + ":i1")!, point)).toBe(start);
    expect(freePortOnBody(scene, scene.pinByKey.get(gate.part.id + ":i0")!, point)).toBeNull();
  });

  it("does not guess a width conversion, a feedback loop, or a drop on empty canvas", () => {
    const { scene, gate, start, center } = board();
    expect(
      freePortOnBody(scene, { ...start, spec: { ...start.spec, width: 8 } }, center),
    ).toBeNull();
    expect(freePortOnBody(scene, scene.pinByKey.get(gate.part.id + ":o")!, center)).toBeNull();
    expect(freePortOnBody(scene, start, { x: gate.x0 - 1, y: center.y })).toBeNull();
  });
});

it("snaps just outside a free pin and avoids ambiguous, occupied and distant near misses", () => {
  const { scene, gate, start, center } = board(1);
  const open = gate.pins.find((pin) => pin.spec.id === "i1")!;
  const used = gate.pins.find((pin) => pin.spec.id === "i0")!;
  const point = { x: gate.x0 - 1.5, y: open.pos.y };
  expect(freePortOnBody(scene, start, point, 2)).toBe(open);
  expect(freePortOnBody(scene, start, point, 1)).toBeNull();
  expect(freePortOnBody(scene, start, { ...point, y: used.pos.y }, 3)).toBeNull();
  expect(freePortOnBody(scene, start, { ...point, y: center.y }, 3)).toBeNull();
});
