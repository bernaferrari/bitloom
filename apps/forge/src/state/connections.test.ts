import { electricalRevision, layoutRevision } from "../sim/electrics";
import { beforeEach, describe, expect, it } from "vitest";
import type { Part, Project, Wire } from "../model/types";
import {
  activeCircuit,
  connect,
  dropWire,
  editor,
  engine,
  loadProject,
  nudgeSelection,
  reattachWire,
  redo,
  undo,
} from "./editor";

const part = (id: string, kind: string, bits = 8): Part => ({
  id,
  kind,
  x: 0,
  y: 0,
  rot: 0,
  props: { bits },
});
const originalWire: Wire = {
  id: "original",
  from: { part: "b", pin: "o" },
  to: { part: "y", pin: "i" },
  via: [{ x: 5, y: 8 }],
};
function fixture(): Project {
  return {
    id: "connections",
    name: "Connections",
    main: "main",
    updatedAt: 1,
    circuits: {
      main: {
        id: "main",
        name: "Main",
        notes: [],
        parts: [
          part("a", "number"),
          part("b", "number"),
          part("y", "probe"),
          part("z", "probe"),
          part("narrow", "probe", 4),
          part("gate", "not"),
        ],
        wires: [originalWire],
      },
    },
  };
}
const port = (part: string, pin: string, dir: "in" | "out") => ({ part, pin, dir });
const observed = (id = "y", bits = 8) => engine.value(engine.netAt(id, "i", "in"), bits);
beforeEach(() => {
  loadProject(fixture(), { fit: false });
  editor.set({ running: false, sound: false, toasts: [] });
  engine.setInput("a", 0xa5);
  engine.setInput("b", 0x12);
});

describe("new connection edits", () => {
  it("replaces one driver as one undo step and restores the real prior signal and route", () => {
    const before = editor.get().project;
    expect(observed()).toEqual({ v: 0x12, u: 0 });
    // The currently resolved geometry, rather than stale caller dir, determines orientation.
    expect(connect(port("y", "i", "out"), port("a", "o", "in"))).toBe(true);
    expect(editor.get().past).toHaveLength(1);
    expect(activeCircuit().wires).toHaveLength(1);
    expect(activeCircuit().wires[0]!.from).toEqual({ part: "a", pin: "o" });
    expect(activeCircuit().wires[0]!.via).toBeUndefined();
    expect(observed()).toEqual({ v: 0xa5, u: 0 });
    const connected = editor.get().project;
    undo();
    expect(editor.get().project).toBe(before);
    expect(activeCircuit().wires).toEqual([originalWire]);
    expect(observed()).toEqual({ v: 0x12, u: 0 });
    redo();
    expect(editor.get().project).toBe(connected);
    expect(observed()).toEqual({ v: 0xa5, u: 0 });
  });

  it("rejects stale ports, same directions and mismatched widths without changing history, redo or runtime", () => {
    editor.set({ selection: ["a"] });
    nudgeSelection(1, 0);
    undo();
    const before = editor.get();
    const version = engine.getVersion();
    for (const [a, b] of [
      [port("a", "o", "out"), port("narrow", "i", "in")],
      [port("missing", "o", "out"), port("y", "i", "in")],
      [port("a", "old-pin", "out"), port("y", "i", "in")],
      [port("a", "o", "out"), port("b", "o", "in")],
      [port("y", "i", "out"), port("narrow", "i", "in")],
    ])
      expect(connect(a!, b!)).toBe(false);
    expect(editor.get().project).toBe(before.project);
    expect(editor.get().past).toBe(before.past);
    expect(editor.get().future).toBe(before.future);
    expect(engine.getVersion()).toBe(version);
    expect(engine.getInput("a")).toBe(0xa5);
    expect(observed()).toEqual({ v: 0x12, u: 0 });
  });

  it("accepts an already-connected pair without rewriting its route, undo history or runtime", () => {
    const before = editor.get();
    const version = engine.getVersion();
    expect(connect(port("b", "o", "out"), port("y", "i", "in"))).toBe(true);
    expect(editor.get().project).toBe(before.project);
    expect(editor.get().past).toBe(before.past);
    expect(editor.get().future).toBe(before.future);
    expect(engine.getVersion()).toBe(version);
    expect(activeCircuit().wires[0]).toBe(originalWire);
  });

  it("resolves an explicitly targeted imported driver conflict while retaining the existing matching wire", () => {
    const project = fixture();
    const matching: Wire = {
      id: "matching",
      from: { part: "a", pin: "o" },
      to: { part: "y", pin: "i" },
      via: [{ x: 4, y: 7 }],
    };
    project.circuits.main!.wires.push(matching);
    loadProject(project, { fit: false });
    engine.setInput("a", 0xa5);
    const before = editor.get().project;
    expect(connect(port("a", "o", "out"), port("y", "i", "in"))).toBe(true);
    expect(activeCircuit().wires).toEqual([matching]);
    expect(activeCircuit().wires[0]).toBe(matching);
    expect(observed()).toEqual({ v: 0xa5, u: 0 });
    expect(editor.get().past).toHaveLength(1);
    undo();
    expect(editor.get().project).toBe(before);
    expect(activeCircuit().wires).toEqual([originalWire, matching]);
  });

  it("allows a same-component feedback connection between distinct compatible pins", () => {
    expect(connect(port("gate", "o", "out"), port("gate", "i0", "in"))).toBe(true);
    expect(activeCircuit().wires).toContainEqual(
      expect.objectContaining({
        from: { part: "gate", pin: "o" },
        to: { part: "gate", pin: "i0" },
      }),
    );
    undo();
    expect(activeCircuit().wires).toEqual([originalWire]);
  });
});

describe("wire reconnection and imported topology", () => {
  it("rejects an invalid reconnection and preserves the old driver and route until a valid drop", () => {
    const before = editor.get().project;
    expect(reattachWire("original", "to", { part: "narrow", pin: "i" })).toBe(false);
    expect(reattachWire("original", "from", { part: "y", pin: "i" })).toBe(false);
    expect(reattachWire("original", "to", { part: "gone", pin: "i" })).toBe(false);
    expect(editor.get().project).toBe(before);
    expect(editor.get().past).toHaveLength(0);
    expect(reattachWire("original", "to", { part: "z", pin: "i" })).toBe(true);
    expect(editor.get().past).toHaveLength(1);
    expect(observed("z")).toEqual({ v: 0x12, u: 0 });
    expect(activeCircuit().wires[0]).toMatchObject({ id: "original", to: { part: "z", pin: "i" } });
    expect(activeCircuit().wires[0]!.via).toBeUndefined();
    undo();
    expect(editor.get().project).toBe(before);
    expect(observed()).toEqual({ v: 0x12, u: 0 });
    expect(activeCircuit().wires[0]!.via).toEqual(originalWire.via);
  });

  it("uses a live 32-bit reusable-chip boundary without losing the high bit", () => {
    const project = fixture();
    project.circuits.wide = {
      id: "wide",
      name: "Wide pass-through",
      isChip: true,
      notes: [],
      parts: [part("data", "number", 32), part("result", "probe", 32)],
      wires: [
        { id: "internal", from: { part: "data", pin: "o" }, to: { part: "result", pin: "i" } },
      ],
    };
    project.circuits.main!.parts.push(
      part("word", "number", 32),
      { ...part("u", "chip"), props: { circuit: "wide" } },
      part("word-display", "probe", 32),
    );
    loadProject(project, { fit: false });
    engine.setInput("word", 0x80000001);
    expect(connect(port("word", "o", "out"), port("u", "data", "in"))).toBe(true);
    const boundaryProject = editor.get().project;
    expect(connect(port("u", "result", "out"), port("word-display", "i", "in"))).toBe(true);
    expect(observed("word-display", 32)).toEqual({ v: 0x80000001, u: 0 });
    undo();
    expect(editor.get().project).toBe(boundaryProject);
    expect(activeCircuit().wires).toHaveLength(2);
    redo();
    expect(observed("word-display", 32)).toEqual({ v: 0x80000001, u: 0 });
  });

  it("keeps imported width mismatches through load, unrelated edits and rejected reconnection", () => {
    const project = fixture();
    const mismatch: Wire = {
      id: "legacy",
      from: { part: "a", pin: "o" },
      to: { part: "narrow", pin: "i" },
    };
    project.circuits.main!.wires.push(mismatch);
    loadProject(project, { fit: false });
    expect(activeCircuit().wires).toContainEqual(mismatch);
    editor.set({ selection: ["gate"] });
    nudgeSelection(3, -2);
    expect(activeCircuit().wires).toContainEqual(mismatch);
    const before = editor.get().project;
    expect(connect(port("b", "o", "out"), port("narrow", "i", "in"))).toBe(false);
    expect(editor.get().project).toBe(before);
    expect(activeCircuit().wires).toContainEqual(mismatch);
    undo();
    expect(activeCircuit().wires).toContainEqual(mismatch);
  });
});

describe("wire drops across projections", () => {
  it("stores the same pin IDs for schematic and spatial picks and restores the real probe in one undo", () => {
    const origin = activeCircuit();
    const state = editor.get();
    const fixed = port("y", "i", "in");
    const loose = port("a", "o", "out");
    const reattach = { wire: "original", end: "from" } as const;
    const schematic = { origin, from: fixed, target: { ...loose, pos: { x: 10, y: 3 } }, reattach };
    const spatial = { origin, from: { ...fixed, x: 8, y: 1 }, target: { ...loose, x: 1, y: 3 }, reattach };
    const results = [schematic, spatial].map((drag) => {
      expect(dropWire({ ...drag, target: null })).toBe(false);
      expect(editor.get().project).toBe(state.project);
      expect(activeCircuit().wires[0]).toBe(originalWire);
      expect(editor.get().past).toHaveLength(0);
      expect(observed().v).toBe(0x12);
      expect(dropWire(drag)).toBe(true);
      expect(editor.get().past).toHaveLength(1);
      expect(observed().v).toBe(0xa5);
      expect(electricalRevision(editor.get().project)).not.toBe(electricalRevision(state.project));
      const result = JSON.stringify(activeCircuit());
      undo();
      expect(activeCircuit()).toBe(origin);
      expect(observed().v).toBe(0x12);
      return result;
    });
    expect(results[0]).toBe(results[1]);
    redo();
    expect(observed().v).toBe(0xa5);
  });

  it("rejects stale drops even when a concurrent move preserved all pin identities", () => {
    const initial = editor.get().project;
    const drag = { origin: activeCircuit(), from: originalWire.to, target: port("a","o","out"),
      reattach: { wire: "original", end: "from" } as const };
    editor.set({ selection: ["a"] });
    nudgeSelection(1, 0);
    const moved = editor.get().project;
    expect(electricalRevision(moved)).toBe(electricalRevision(initial));
    expect(layoutRevision(moved)).not.toBe(layoutRevision(initial));
    expect(dropWire(drag)).toBe(false);
    expect(editor.get().project).toBe(moved);
    expect(editor.get().past).toHaveLength(1);
    expect(observed().v).toBe(0x12);
  });
});
