import { afterEach, expect, it } from "vitest";
import type { Project } from "../model/types";
import { changeKind, editor, engine, exitChip, loadProject, openCircuit, undo } from "./editor";
import { openGateCircuit } from "./gateCircuit";
const initial = editor.get();
afterEach(() => editor.set(initial));
it("opens the selected occurrence as an editable implementation and restores it in one undo", () => {
  const project: Project = { id: "p", main: "main", name: "XNOR", updatedAt: 0, circuits: { main: { id: "main", name: "Main", notes: [],
    parts: [{ id: "gate", kind: "xnor", x: 8, y: 0, rot: 0, props: {} }, { id: "a", kind: "switch", x: 0, y: 0, rot: 0, props: {} }, { id: "b", kind: "switch", x: 0, y: 6, rot: 0, props: {} }, { id: "y", kind: "led", x: 18, y: 0, rot: 0, props: {} }],
    wires: [{ id: "b-in", from: { part: "b", pin: "o" }, to: { part: "gate", pin: "i1" } }, { id: "in", from: { part: "a", pin: "o" }, to: { part: "gate", pin: "i0" } }, { id: "out", from: { part: "gate", pin: "o" }, to: { part: "y", pin: "i" } }] } } };
  loadProject(project);
  expect(openGateCircuit("gate")).toBe(true);
  expect(editor.get().instanceTrail).toEqual(["gate"]);
  expect(editor.get().project.circuits.main!.wires).toEqual(project.circuits.main!.wires);
  expect(editor.get().project.circuits[editor.get().active]!.parts.filter(part => part.kind === "not").length).toBeGreaterThan(0);
  const implementation = editor.get().project.circuits[editor.get().active]!;
  const finalInverter = implementation.parts.filter(part => part.kind === "not").at(-1)!;
  changeKind(finalInverter.id, "buf");
  exitChip();
  expect(engine.value(engine.netAt("gate", "o", "out"), 1)).toEqual({ v: 0, u: 0 });
  undo();
  expect(engine.value(engine.netAt("gate", "o", "out"), 1)).toEqual({ v: 1, u: 0 });
  undo();
  expect(editor.get().project.circuits).toEqual(project.circuits);
  expect(editor.get().active).toBe("main");
});

it("puts the plain gate back, with no undo step, when you only looked inside", () => {
  const project: Project = { id: "p2", main: "main", name: "AND", updatedAt: 0, circuits: { main: { id: "main", name: "Main", notes: [], wires: [],
    parts: [{ id: "gate", kind: "and", x: 8, y: 0, rot: 0, props: {} }] } } };
  loadProject(project);
  editor.set({ camera: { x: 12, y: 34, zoom: 1.2 } });
  expect(openGateCircuit("gate")).toBe(true);
  exitChip();
  const s = editor.get();
  expect(s.project.circuits).toEqual(project.circuits);
  expect(s.past).toHaveLength(0);
  expect(s.selection).toEqual(["gate"]);
  expect(s.camera).toEqual({ x: 12, y: 34, zoom: 1.2 });
});

it("unwinds untouched nested circuit exploration when returning directly to the main circuit", () => {
  const project: Project = { id: "nested", main: "main", name: "Nested", updatedAt: 0, circuits: { main: { id: "main", name: "Main", notes: [], wires: [], parts: [{ id: "gate", kind: "and", x: 8, y: 0, rot: 0, props: {} }] } } };
  loadProject(project);
  openGateCircuit("gate");
  const inner = editor.get().project.circuits[editor.get().active]!;
  openGateCircuit(inner.parts.find(p => p.kind === "nand")!.id);
  openCircuit("main");
  expect(editor.get().project.circuits).toEqual(project.circuits);
  expect(editor.get().past).toHaveLength(0);
});
