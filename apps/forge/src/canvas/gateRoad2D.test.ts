import { describe, expect, it, vi } from "vitest";
import type { Part, Project, Rot, Wire } from "../model/types";
import { Engine } from "../sim/engine";
import { signalDisplay } from "../render/signalPresentation";
import { buildScene, computeNets } from "./scene";
import { gateRoadFaces, gateRoadGeometry, observeGateRoad } from "./gateRoad2D";

function fixture(kind: string, props: Part["props"] = {}, rot: Rot = 0) {
  const gate: Part = { id: "g", kind, props, rot, x: 12, y: -3 };
  const project: Project = { id: "road", name: "Roads", main: "main", updatedAt: 1, circuits: { main: { id: "main", name: "Main", parts: [gate], wires: [], notes: [] } } };
  const scene = buildScene(project.circuits.main!, project);
  return { gate, project, scene, part: scene.parts[0]! };
}

describe("gate road teaching geometry", () => {
  it.each([["and", "both"], ["or", "any"], ["xor", "different"], ["not", "flip"], ["buf", "pass"]])("names the %s rule while preserving the primitive's identity", (kind, rule) => {
    const face = gateRoadGeometry(fixture(kind).part)!;
    expect(face.junction.rule).toBe(rule);
    expect(face.name).toBe(kind.toUpperCase());
    expect(face.body.d).not.toBe("");
    expect(face.inversion).toBeNull();
  });
  it.each(["nand", "nor", "xnor"])("keeps %s inversion separate from the input junction", (kind) => {
    const face = gateRoadGeometry(fixture(kind).part)!;
    expect(face.junction.inverted).toBe(true);
    expect(face.inversion).not.toBeNull();
    expect(face.output.points).toEqual([face.station, face.inversion, { x: face.output.pin.pos.x * 10, y: face.output.pin.pos.y * 10 }]);
    expect(face.inputs.every((lane) => lane.points.at(-1) === face.station)).toBe(true);
  });
  it("calls higher-input AND All and excludes bus words and higher-input XOR parity", () => {
    expect(gateRoadGeometry(fixture("and", { inputs: 4, bits: 1 }).part)?.junction.rule).toBe("all");
    expect(gateRoadGeometry(fixture("and", { inputs: 2, bits: 4 }).part)).toBeNull();
    expect(gateRoadGeometry(fixture("xor", { inputs: 3, bits: 1 }).part)).toBeNull();
    expect(gateRoadGeometry(fixture("xnor", { inputs: 4, bits: 1 }).part)).toBeNull();
    expect(gateRoadGeometry(fixture("dff").part)).toBeNull();
  });
  it.each([0, 1, 2, 3] as const)("keeps every lane connected to actual pin geometry at rotation %s", (rot) => {
    const { part } = fixture("nand", { inputs: 2, bits: 1 }, rot);
    const face = gateRoadGeometry(part)!;
    for (const lane of face.inputs) expect(lane.points[0]).toEqual({ x: lane.pin.pos.x * 10, y: lane.pin.pos.y * 10 });
    expect(face.output.points.at(-1)).toEqual({ x: face.output.pin.pos.x * 10, y: face.output.pin.pos.y * 10 });
    expect(face.station.x).toBeGreaterThan(part.x0 * 10);
    expect(face.station.x).toBeLessThan(part.x1 * 10);
    expect(face.station.y).toBeGreaterThan(part.y0 * 10);
    expect(face.station.y).toBeLessThan(part.y1 * 10);
    expect(gateRoadGeometry(part)).toBe(face);
  });
});

describe("observed junction values", () => {
  it("keeps an observed zero on the outgoing road and distinguishes floating X", () => {
    const { project, part, scene } = fixture("and");
    project.circuits.main!.parts.push({ id: "a", kind: "switch", props: {}, rot: 0, x: -2, y: 0 });
    project.circuits.main!.wires.push({ id: "a_g", from: { part: "a", pin: "o" }, to: { part: "g", pin: "i0" } });
    const engine = new Engine(); engine.compile(project, project.main);
    const nets = computeNets(scene, engine);
    const read = (pin: typeof part.pins[number]) => { const value = engine.value(nets.pin[pin.idx]!, 1); return signalDisplay(value.v, value.u, 1); };
    const result = observeGateRoad(gateRoadGeometry(part)!, read);
    expect(result.inputs.map((input) => input.value.text)).toEqual(["0", "X"]);
    expect(result.output.value).toEqual({ text: "0", binary: "0", tone: "low" });
  });
  it("reports the simulator's pending output rather than recomputing a second NAND result", () => {
    const { project } = fixture("nand");
    const sources: Part[] = ["a", "b"].map((id, index) => ({ id, kind: "switch", props: {}, rot: 0, x: -2, y: index * 5 }));
    const wires: Wire[] = sources.map((part, index) => ({ id: `input${index}`, from: { part: part.id, pin: "o" }, to: { part: "g", pin: `i${index}` } }));
    project.circuits.main!.parts.push(...sources); project.circuits.main!.wires.push(...wires);
    const engine = new Engine(); engine.compile(project, project.main);
    const scene = buildScene(project.circuits.main!, project);
    const nets = computeNets(scene, engine);
    const face = gateRoadGeometry(scene.partById.get("g")!)!;
    const read = (pin: typeof face.output.pin) => { const value = engine.value(nets.pin[pin.idx]!, 1); return signalDisplay(value.v, value.u, 1); };
    engine.setSlowmo(true); engine.setInput("a", 1); engine.setInput("b", 1); engine.stepWave();
    const pending = observeGateRoad(face, read);
    expect(pending.inputs.map((input) => input.value.text)).toEqual(["1", "1"]);
    expect(pending.output.value.text).toBe("1");
    engine.stepWave();
    expect(observeGateRoad(face, read).output.value.text).toBe("0");
  });
  it("does no reading for an empty large-design focus and bounds the eligible faces", () => {
    const read = vi.fn();
    const empty = gateRoadFaces([]);
    empty.forEach((face) => observeGateRoad(face, read));
    expect(read).not.toHaveBeenCalled();
    const parts = Array.from({ length: 100 }, () => fixture("and").part);
    expect(gateRoadFaces(parts)).toHaveLength(32);
  });
});
