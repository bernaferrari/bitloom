import { beforeEach, describe, expect, it } from "vitest";
import {
  activeCircuit,
  beginGesture,
  cancelGesture,
  commit,
  editor,
  emptyProject,
  endGesture,
  live,
  loadProject,
  redo,
  setWireViaLive,
  undo,
} from "./editor";

beforeEach(() => {
  const project = emptyProject();
  project.circuits[project.main]!.parts = [
    { id: "a", kind: "switch", x: 0, y: 0, rot: 0, props: {} },
    { id: "b", kind: "led", x: 20, y: 0, rot: 0, props: {} },
  ];
  project.circuits[project.main]!.wires = [
    { id: "wire", from: { part: "a", pin: "o" }, to: { part: "b", pin: "i" } },
  ];
  loadProject(project, { fit: false });
});

const move = (x: number) =>
  live((c) => ({ ...c, parts: c.parts.map((p) => (p.id === "a" ? { ...p, x } : p)) }));

describe("abandoning a live canvas gesture", () => {
  it("restores the exact document and leaves the existing undo/redo history intact", () => {
    commit((c) => ({ ...c, name: "Renamed" }));
    undo();
    const before = editor.get();
    beginGesture();
    move(8);
    move(15);
    expect(activeCircuit().parts[0]!.x).toBe(15);
    expect(cancelGesture()).toBe(true);
    expect(editor.get().project).toBe(before.project);
    expect(editor.get().past).toBe(before.past);
    expect(editor.get().future).toBe(before.future);
    endGesture();
    expect(editor.get().past).toBe(before.past);
    redo();
    expect(activeCircuit().name).toBe("Renamed");
    expect(activeCircuit().parts[0]!.x).toBe(0);
  });

  it("drops a live wire route without introducing an undo step", () => {
    const before = editor.get().project;
    beginGesture();
    setWireViaLive("wire", [
      { x: 10, y: 1 },
      { x: 10, y: 8 },
    ]);
    expect(activeCircuit().wires[0]!.via).toHaveLength(2);
    cancelGesture();
    expect(editor.get().project).toBe(before);
    expect(editor.get().past).toEqual([]);
    expect(activeCircuit().wires[0]!.via).toBeUndefined();
  });

  it("retains a newer committed edit and clears the stale checkpoint", () => {
    beginGesture();
    move(8);
    commit((c) => ({ ...c, name: "Newer edit" }));
    const committed = editor.get();
    expect(cancelGesture()).toBe(false);
    expect(editor.get().project).toBe(committed.project);
    endGesture();
    expect(editor.get().past).toBe(committed.past);
    expect(activeCircuit().name).toBe("Newer edit");
  });

  it("does not undo an explicit undo performed during the drag", () => {
    commit((c) => ({ ...c, name: "Undo this" }));
    beginGesture();
    move(8);
    undo();
    const undone = editor.get();
    expect(cancelGesture()).toBe(false);
    expect(editor.get().project).toBe(undone.project);
    expect(editor.get().future).toBe(undone.future);
  });

  it("cannot restore a previous project after switching documents", () => {
    beginGesture();
    move(8);
    const replacement = emptyProject("Another project");
    loadProject(replacement, { fit: false });
    expect(cancelGesture()).toBe(false);
    expect(editor.get().project).toBe(replacement);
    expect(cancelGesture()).toBe(false);
  });

  it("preserves ordinary completed-drag undo and redo", () => {
    beginGesture();
    move(8);
    move(12);
    endGesture();
    expect(editor.get().past).toHaveLength(1);
    expect(cancelGesture()).toBe(false);
    undo();
    expect(activeCircuit().parts[0]!.x).toBe(0);
    redo();
    expect(activeCircuit().parts[0]!.x).toBe(12);
  });
});
