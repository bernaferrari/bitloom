import { describe, expect, it } from "vitest";
import type { Circuit, Project } from "../model/types";
import { automaticWireRoutes, cleanWireRoutes } from "./wireCleanup";
import { editor, loadProject, undo } from "./editor";
const circuit: Circuit = { id: "main", name: "Main", notes: [], parts: [
  { id: "a", kind: "switch", x: 0, y: 0, rot: 0, props: {} },
  { id: "b", kind: "led", x: 10, y: 0, rot: 0, props: {} },
], wires: [{ id: "wire", from: { part: "a", pin: "o" }, to: { part: "b", pin: "i" }, label: "Keep this", via: [{ x: 6, y: 8 }] }] };
describe("wire cleanup", () => {
  it("preserves topology, names and unrelated document objects", () => {
    const cleaned = automaticWireRoutes(circuit, new Set(["wire"]));
    expect(cleaned.parts).toBe(circuit.parts);
    expect(cleaned.wires[0]).toEqual({ id: "wire", from: circuit.wires[0]!.from, to: circuit.wires[0]!.to, label: "Keep this" });
    expect(automaticWireRoutes(circuit, new Set())).toBe(circuit);
  });
  it("restores all bends with a single undo", () => {
    const project: Project = { id: "cleanup", name: "Cleanup", main: "main", updatedAt: 0, circuits: { main: circuit } };
    loadProject(project, { fit: false });
    cleanWireRoutes(["wire"]);
    expect(editor.get().project.circuits.main!.wires[0]!.via).toBeUndefined();
    undo();
    expect(editor.get().project.circuits.main!.wires[0]!.via).toEqual([{ x: 6, y: 8 }]);
  });
});
