import { describe, expect, it } from "vitest";
import { activeCircuit, beginGesture, cancelGesture, editor, emptyProject, endGesture, live, loadProject, redo, undo } from "../state/editor";
import { applySelectionMove, captureSelectionMove, draggedSegmentVia } from "./editingGestures";
import { routeVia } from "./geometry";

function fixture() {
  const project = emptyProject();
  const circuit = project.circuits[project.main]!;
  circuit.parts = [
    { id: "a", kind: "switch", x: 0, y: 0, rot: 0, props: {} },
    { id: "b", kind: "led", x: 20, y: 8, rot: 0, props: {} },
    { id: "locked", kind: "led", x: 20, y: 16, rot: 0, props: {}, locked: true },
  ];
  circuit.notes = [{ id: "note", x: 8, y: 12, text: "Keep me with the machine", color: "#8b7bff" }];
  circuit.wires = [
    { id: "internal", from: { part: "a", pin: "o" }, to: { part: "b", pin: "i" }, via: [{ x: 12, y: 1 }, { x: 12, y: 9 }] },
    { id: "boundary", from: { part: "a", pin: "o" }, to: { part: "locked", pin: "i" }, via: [{ x: 14, y: 1 }, { x: 14, y: 17 }] },
  ];
  loadProject(project, { fit: false });
  return circuit;
}

describe("projection-independent selection gestures", () => {
  it("moves internal manual routes and notes, leaves locked parts and boundary routes anchored, and undoes once", () => {
    const original = fixture();
    const move = captureSelectionMove(original, ["a", "b", "locked", "note"]);
    beginGesture();
    live((circuit) => applySelectionMove(circuit, move, 3, 2));
    live((circuit) => applySelectionMove(circuit, move, 7, -2));
    endGesture();
    expect(activeCircuit().wires[0]!.via).toEqual([{ x: 19, y: -1 }, { x: 19, y: 7 }]);
    expect(activeCircuit().wires[1]).toBe(original.wires[1]);
    expect(activeCircuit().parts[2]).toBe(original.parts[2]);
    expect(activeCircuit().notes[0]).toMatchObject({ x: 15, y: 10 });
    expect(editor.get().past).toHaveLength(1);
    undo();
    expect(activeCircuit()).toBe(original);
    redo();
    expect(activeCircuit().parts[0]).toMatchObject({ x: 7, y: -2 });
  });

  it("abandoning a group drag restores the document without consuming the previous Undo", () => {
    const original = fixture();
    const move = captureSelectionMove(original, ["a", "b"]);
    beginGesture();
    live((circuit) => applySelectionMove(circuit, move, 10, 3));
    expect(cancelGesture()).toBe(true);
    expect(activeCircuit()).toBe(original);
    expect(editor.get().past).toHaveLength(0);
    expect(editor.get().future).toHaveLength(0);
  });
});

describe("wire segment gestures", () => {
  const drag = {
    pts: [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 6 }, { x: 20, y: 6 }], k: 1,
    a: { pos: { x: 0, y: 0 }, dir: { x: 1, y: 0 } },
    b: { pos: { x: 20, y: 6 }, dir: { x: -1, y: 0 } }, origVia: undefined,
  };
  it("clips a segment before it enters either part and restores auto-route at its origin", () => {
    const result = draggedSegmentVia(drag, -20);
    expect(result.delta).toBe(-9);
    expect(routeVia(drag.a.pos, drag.a.dir, drag.b.pos, drag.b.dir, result.via!)).not.toBeNull();
    expect(draggedSegmentVia(drag, 0)).toEqual({ delta: 0, via: undefined });
  });
});
