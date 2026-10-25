import { expect, it } from "vitest";
import { chipBoundary, partGeom } from "./library";
import type { Circuit, Project } from "./types";
import { Engine } from "../sim/engine";
import { readProject } from "../state/share";

it("reorders chip appearance without changing pin identity or computation", () => {
  const inner: Circuit = { id: "inner", name: "Two wires", isChip: true, parts: [
    { id: "a", kind: "switch", x: 0, y: 0, rot: 0, props: {} }, { id: "b", kind: "switch", x: 0, y: 6, rot: 0, props: {} },
    { id: "x", kind: "led", x: 8, y: 0, rot: 0, props: {} }, { id: "y", kind: "led", x: 8, y: 6, rot: 0, props: {} },
  ], wires: [{ id: "ax", from: { part: "a", pin: "o" }, to: { part: "x", pin: "i" } }, { id: "by", from: { part: "b", pin: "o" }, to: { part: "y", pin: "i" } }], notes: [] };
  const chip = { id: "chip", kind: "chip", x: 4, y: 0, rot: 0 as const, props: { circuit: "inner" } };
  const project: Project = { id: "p", name: "Appearance", updatedAt: 0, main: "main", circuits: { inner, main: { id: "main", name: "Main", notes: [], parts: [chip, { id: "source", kind: "switch", x: 0, y: 0, rot: 0, props: {} }], wires: [{ id: "in", from: { part: "source", pin: "o" }, to: { part: "chip", pin: "a" } }] } } };
  const before = partGeom(chip, project).pins.find(pin => pin.id === "a")!.at;
  const reordered = { ...inner, pinOrder: { inputs: ["b", "a"], outputs: ["y", "x"] } };
  project.circuits.inner = reordered;
  expect(chipBoundary(reordered).inputs.map(pin => pin.partId)).toEqual(["b", "a"]);
  expect(partGeom(chip, project).pins.find(pin => pin.id === "a")!.at).not.toBe(before);
  const engine = new Engine(); engine.compile(project, "main"); engine.setInput("source", 1);
  expect(engine.value(engine.netAt("chip", "x", "out"), 1)).toEqual({ v: 1, u: 0 });
  const read = readProject({ ...project, circuits: { ...project.circuits, inner: { ...reordered, pinOrder: { inputs: ["gone", "b", "b", "a", 5], outputs: ["y", "x"] } } } });
  expect(read.ok && read.project.circuits.inner!.pinOrder).toEqual({ inputs: ["b", "a"], outputs: ["y", "x"] });
});
