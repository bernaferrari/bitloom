import { describe, expect, it } from "vitest";
import { wrappedGate } from "../model/gateCircuit";
import type { Circuit, Project } from "../model/types";
import { activeCircuit, changeKind, editor, loadProject, undo } from "./editor";
import { openGateCircuit, restoreGateSymbol } from "./gateCircuit";
import { persistentProject } from "./explorationSnapshot";

const legacy: Circuit = { id: "inner", name: "AND", glyph: "AND", isChip: true, notes: [], parts: [
  { id: "i0", kind: "switch", x: 0, y: 2, rot: 0, props: { bits: 1 } },
  { id: "i1", kind: "switch", x: 0, y: 8, rot: 0, props: { bits: 1 } },
  { id: "g0", kind: "and", x: 16, y: 2, rot: 0, props: { bits: 1, inputs: 2 } },
  { id: "o", kind: "led", x: 32, y: 2, rot: 0, props: { bits: 1 } },
], wires: [
  { id: "a", from: { part: "i0", pin: "o" }, to: { part: "g0", pin: "i0" } },
  { id: "b", from: { part: "i1", pin: "o" }, to: { part: "g0", pin: "i1" } },
  { id: "y", from: { part: "g0", pin: "o" }, to: { part: "o", pin: "i" } },
] };
const fixture = (): Project => ({ id: "identity", name: "Identity", main: "main", updatedAt: 0, circuits: {
  main: { id: "main", name: "Main", parts: [{ id: "gate", kind: "chip", x: 8, y: 2, rot: 0, props: { circuit: "inner" }, label: "AND" }], wires: [], notes: [] },
  inner: structuredClone(legacy),
} });
describe("a gate keeps its identity", () => {
  it("unwraps nested legacy exploration and rejects cycles", () => {
    const project = fixture();
    project.circuits.nested = { ...structuredClone(legacy), id: "nested" };
    project.circuits.inner!.parts[2] = { ...project.circuits.inner!.parts[2]!, kind: "chip", props: { circuit: "nested" } };
    expect(wrappedGate(project.circuits.main!.parts[0]!, project)?.kind).toBe("and");
    project.circuits.nested.parts[2] = { ...project.circuits.nested.parts[2]!, kind: "chip", props: { circuit: "inner" } };
    expect(wrappedGate(project.circuits.main!.parts[0]!, project)).toBeNull();
  });
  it("restores a proven legacy wrapper with Undo, but rejects rewired or changed internals", () => {
    const before = editor.get(), project = fixture();
    try {
      loadProject(project, { fit: false });
      expect(activeCircuit().parts[0]!.kind).toBe("and");
      undo();
      expect(restoreGateSymbol("gate")).toBe(true);
      expect(activeCircuit().parts[0]!.kind).toBe("and");
      expect(activeCircuit().parts[0]!.label).toBeUndefined();
      undo(); expect(activeCircuit().parts[0]!.kind).toBe("chip");
      project.circuits.inner!.parts[2]!.kind = "or";
      expect(wrappedGate(project.circuits.main!.parts[0]!, project)).toBeNull();
      project.circuits.inner = structuredClone(legacy);
      project.circuits.inner.wires[1]!.from.part = "i0";
      expect(wrappedGate(project.circuits.main!.parts[0]!, project)).toBeNull();
    } finally { editor.set(before); }
  });
  it("persists the original through nested inspection, but preserves real edits", () => {
    const before = editor.get(), project = fixture();
    project.circuits.main!.parts[0] = { id: "gate", kind: "and", x: 8, y: 2, rot: 0, props: {} };
    delete project.circuits.inner;
    try {
      loadProject(project, { fit: false });
      const original = editor.get().project;
      openGateCircuit("gate");
      openGateCircuit(activeCircuit().parts.find(p => p.kind === "nand")!.id);
      expect(persistentProject(editor.get().project)).toBe(original);
      changeKind(activeCircuit().parts.find(p => p.kind === "and")!.id, "or");
      expect(persistentProject(editor.get().project)).toBe(editor.get().project);
    } finally { editor.set(before); }
  });
});
