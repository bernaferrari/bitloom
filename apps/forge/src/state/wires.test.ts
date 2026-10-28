import { describe, expect, it } from "vitest";
import { activeCircuit, connectWireBranch, engine, addPart, changeKind, deleteSelection, editor, loadProject, nudgeSelection, reattachWire, redo, setLabel, setWireVia, undo, beginGesture, endGesture, setWireViaLive } from "./editor";
import { buildScene, computeNets } from "../canvas/scene";
import { hoverTip } from "../canvas/hoverTip";
import type { Project } from "../model/types";

function fixture(): Project {
  return {
    id: "p_t",
    name: "t",
    main: "c",
    updatedAt: 0,
    circuits: {
      c: {
        id: "c",
        name: "Main",
        notes: [],
        parts: [
          { id: "s", kind: "switch", x: 0, y: 0, rot: 0, props: {}, label: "A" },
          { id: "l1", kind: "led", x: 20, y: 6, rot: 0, props: {}, label: "Y" },
          { id: "l2", kind: "led", x: 20, y: 14, rot: 0, props: {}, label: "Z" },
        ],
        wires: [{ id: "w", from: { part: "s", pin: "o" }, to: { part: "l1", pin: "i" } }],
      },
    },
  };
}

const wire = () => activeCircuit().wires.find((w) => w.id === "w");

describe("wire editing", () => {
  it("a manual route is one undo step and survives undo / redo", () => {
    loadProject(fixture(), { fit: false });
    const via = [
      { x: 13, y: 1 },
      { x: 13, y: 7 },
    ];
    beginGesture();
    setWireViaLive("w", [{ x: 12, y: 1 }, { x: 12, y: 7 }]);
    setWireViaLive("w", via);
    endGesture();
    expect(wire()!.via).toEqual(via);
    undo();
    expect(wire()!.via).toBeUndefined();
    redo();
    expect(wire()!.via).toEqual(via);
    // double-click reset
    setWireVia("w", undefined);
    expect(wire()!.via).toBeUndefined();
    expect("via" in wire()!).toBe(false);
    undo();
    expect(wire()!.via).toEqual(via);
  });

  it("nudging both ends moves the manual route along; nudging one end keeps it", () => {
    loadProject(fixture(), { fit: false });
    setWireVia("w", [
      { x: 13, y: 1 },
      { x: 13, y: 7 },
    ]);
    editor.set({ selection: ["s", "l1"] });
    nudgeSelection(2, 0);
    expect(wire()!.via).toEqual([
      { x: 15, y: 1 },
      { x: 15, y: 7 },
    ]);
    editor.set({ selection: ["l1"] });
    nudgeSelection(0, 1);
    expect(wire()!.via).toEqual([
      { x: 15, y: 1 },
      { x: 15, y: 7 },
    ]);
  });

  it("dragging a wire end onto another pin re-attaches it (one undo step, route reset)", () => {
    loadProject(fixture(), { fit: false });
    setWireVia("w", [
      { x: 13, y: 1 },
      { x: 13, y: 7 },
    ]);
    expect(reattachWire("w", "to", { part: "l2", pin: "i" })).toBe(true);
    expect(wire()!.to).toEqual({ part: "l2", pin: "i" });
    expect(wire()!.via).toBeUndefined();
    expect(activeCircuit().wires).toHaveLength(1);
    undo();
    expect(wire()!.to).toEqual({ part: "l1", pin: "i" });
    // dropping back on the same pin is a no-op
    expect(reattachWire("w", "to", { part: "l1", pin: "i" })).toBe(false);
  });
});

describe("hover card never shows stale text (\"I changed a light, the text stayed\")", () => {
  const tipFor = (id: string) => {
    const s = editor.get();
    const scene = buildScene(activeCircuit(s), s.project);
    const nets = computeNets(scene, { netAt: () => -1 });
    return hoverTip({ sx: 0, sy: 0, kind: "part", id }, scene, nets, s.project, "en", () => ({ v: 0, u: 0 }));
  };

  it("follows relabels, deletes and undo of the hovered light", () => {
    loadProject(fixture(), { fit: false });
    expect(tipFor("l1")!.text).toContain("Y");
    setLabel("l1", "carry");
    expect(tipFor("l1")!.text).toContain("carry");
    expect(tipFor("l1")!.text).not.toContain("· Y");
    editor.set({ selection: ["l1"] });
    deleteSelection();
    expect(tipFor("l1")).toBeNull();
    undo();
    expect(tipFor("l1")!.text).toContain("carry");
  });
});

describe("changing a part's type (\"I changed a light to something else\")", () => {
  it("light → display keeps position, wire and its output name", () => {
    loadProject(fixture(), { fit: false });
    expect(changeKind("l1", "probe")).toBe(true);
    const p = activeCircuit().parts.find((x) => x.id === "l1")!;
    expect(p).toMatchObject({ kind: "probe", x: 20, y: 6, label: "Y" });
    expect(activeCircuit().wires).toHaveLength(1);
  });

  it("light → gate drops the output name (it no longer means anything) and keeps the matching input wire", () => {
    loadProject(fixture(), { fit: false });
    expect(changeKind("l1", "not")).toBe(true);
    const p = activeCircuit().parts.find((x) => x.id === "l1")!;
    expect(p.kind).toBe("not");
    expect(p.label).toBeUndefined();
    expect("label" in p).toBe(false);
    // the NOT gate's input is "i" too, so the wire survives
    expect(activeCircuit().wires).toHaveLength(1);
    undo();
    expect(activeCircuit().parts.find((x) => x.id === "l1")).toMatchObject({ kind: "led", label: "Y" });
  });

  it("wires to pins that no longer exist are dropped", () => {
    loadProject(fixture(), { fit: false });
    changeKind("l1", "switch");
    expect(activeCircuit().wires).toHaveLength(0);
    // switch → it is an input now, so it gets a fresh input name instead of the stale "Y"
    expect(activeCircuit().parts.find((x) => x.id === "l1")!.label).toBe("B");
  });

  it("new lights reuse a freed name instead of duplicating one", () => {
    loadProject(fixture(), { fit: false });
    editor.set({ selection: ["l1"] });
    deleteSelection(); // frees "Y"; "Z" is still taken
    const id = addPart("led", 30, 0);
    expect(activeCircuit().parts.find((x) => x.id === id)!.label).toBe("Y");
    const id2 = addPart("led", 30, 4);
    expect(activeCircuit().parts.find((x) => x.id === id2)!.label).toBe("W");
  });
});


describe("signal branches", () => {
  it("adds a light without interrupting the existing destination, with one Undo", () => {
    loadProject(fixture(), { fit: false });
    engine.setInput("s", 1);
    const before = editor.get().project, original = wire();
    expect(connectWireBranch("w", { part: "l2", pin: "i" }, [{ x: 12, y: 1 }])).toBe(true);
    expect(wire()).toBe(original);
    expect(activeCircuit().wires).toHaveLength(2);
    for (const id of ["l1", "l2"]) expect(engine.value(engine.netAt(id, "i", "in"), 1)).toMatchObject({ v: 1, u: 0 });
    const after = editor.get().project;
    expect(connectWireBranch("w", { part: "l2", pin: "i" }, [])).toBe(true);
    expect(editor.get().project).toBe(after);
    undo(); expect(editor.get().project).toBe(before);
    redo(); expect(editor.get().project).toBe(after);
    engine.setInput("s", 0);
    for (const id of ["l1", "l2"]) expect(engine.value(engine.netAt(id, "i", "in"), 1)).toMatchObject({ v: 0, u: 0 });
  });
  it("rejects output-to-output branches and missing wires without editing", () => {
    loadProject(fixture(), { fit: false });
    const before = editor.get().project;
    expect(connectWireBranch("w", { part: "s", pin: "o" }, [])).toBe(false);
    expect(connectWireBranch("missing", { part: "l2", pin: "i" }, [])).toBe(false);
    expect(editor.get().project).toBe(before);
  });
});
