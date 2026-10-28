import { buildScene } from "./scene";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Part, Project } from "../model/types";
import { activeCircuit, commit, editor, engine, loadProject, redo, undo } from "../state/editor";
import { partBounds, placedPins } from "../model/geometry";
import { sfx } from "../ui/sound";
import { heldLanding, placeHeldFree, placeAt, placeFromQuickAdd } from "./place";

vi.mock("../ui/sound", () => ({ sfx: vi.fn() }));
const part = (id: string, kind: string, bits: number): Part => ({
  id,
  kind,
  x: 0,
  y: 0,
  rot: 0,
  props: { bits },
});

/** Two bodies are clear with a one-cell gap, plus the caption row printed under each one. */
function separated(a: ReturnType<typeof partBounds>, b: ReturnType<typeof partBounds>) {
  return a.x + a.w + 1 <= b.x || b.x + b.w + 1 <= a.x || a.y + a.h + 2 <= b.y || b.y + b.h + 2 <= a.y;
}
function automaticFixture(parts: Part[], chips: Project["circuits"] = {}) {
  const project = fixture();
  project.circuits = { main: { ...project.circuits.main!, parts }, ...chips };
  loadProject(project, { fit: false });
  editor.set({ camera: { x: 18, y: -40, zoom: 1.5 } });
}

describe("automatic quick-add placement", () => {
  it("places beside an occupied anchor at the nearest clear grid position with one Undo and no camera movement", () => {
    automaticFixture([part("gate", "and", 1)]);
    const before = editor.get().project;
    const camera = editor.get().camera;
    const gate = partBounds(activeCircuit().parts[0]!, before);
    const anchor = { wx: gate.x + gate.w / 2, wy: gate.y + gate.h / 2, sx: 0, sy: 0 };
    placeFromQuickAdd(anchor, "not");
    const added = activeCircuit().parts.at(-1)!;
    const bounds = partBounds(added, editor.get().project);
    expect(separated(bounds, gate)).toBe(true);
    const original = { x: Math.round(anchor.wx - bounds.w / 2), y: Math.round(anchor.wy - bounds.h / 2) };
    const distance = (bounds.x - original.x) ** 2 + (bounds.y - original.y) ** 2;
    // Independent small-grid oracle: no closer integer position may have the required gap.
    for (let x = original.x - 12; x <= original.x + 12; x++) for (let y = original.y - 12; y <= original.y + 12; y++) {
      if ((x - original.x) ** 2 + (y - original.y) ** 2 < distance) expect(separated({ ...bounds, x, y }, gate)).toBe(false);
    }
    expect(editor.get().camera).toBe(camera);
    expect(editor.get().past).toHaveLength(1);
    const after = editor.get().project;
    undo();
    expect(editor.get().project).toBe(before);
    redo();
    expect(editor.get().project).toBe(after);
    expect(editor.get().camera).toBe(camera);
  });

  it("preserves the exact rounded clicked anchor when its footprint is free", () => {
    automaticFixture([part("gate", "and", 1)]);
    placeFromQuickAdd({ wx: 100.25, wy: -50.25, sx: 0, sy: 0 }, "not");
    const bounds = partBounds(activeCircuit().parts.at(-1)!, editor.get().project);
    expect(bounds.x).toBe(Math.round(100.25 - bounds.w / 2));
    expect(bounds.y).toBe(Math.round(-50.25 - bounds.h / 2));
  });

  it("keeps repeated additions clear of every existing footprint", () => {
    automaticFixture([part("gate", "and", 1)]);
    for (let i = 0; i < 12; i++) placeFromQuickAdd({ wx: 2, wy: 2, sx: 0, sy: 0 }, "not");
    const bounds = activeCircuit().parts.map((p) => partBounds(p, editor.get().project));
    for (let i = 0; i < bounds.length; i++) for (let j = i + 1; j < bounds.length; j++) expect(separated(bounds[i]!, bounds[j]!)).toBe(true);
  });

  it.each([{ wx: 2, wy: 2 }, { wx: 4, wy: 5 }, { wx: -2, wy: 3 }])("finds the nearest opening through intersecting obstacle bands at $wx,$wy", (anchor) => {
    automaticFixture([part("a", "and", 1), { ...part("b", "and", 1), x: 1, y: 5 }, { ...part("c", "and", 1), x: -5, y: 0 }]);
    const occupied = activeCircuit().parts.map((p) => partBounds(p, editor.get().project));
    placeFromQuickAdd({ ...anchor, sx: 0, sy: 0 }, "not");
    const added = partBounds(activeCircuit().parts.at(-1)!, editor.get().project);
    const original = { x: Math.round(anchor.wx - added.w / 2), y: Math.round(anchor.wy - added.h / 2) };
    const d2 = (added.x - original.x) ** 2 + (added.y - original.y) ** 2;
    expect(occupied.every((box) => separated(added, box))).toBe(true);
    for (let x = original.x - 16; x <= original.x + 16; x++) for (let y = original.y - 16; y <= original.y + 16; y++) {
      if ((x - original.x) ** 2 + (y - original.y) ** 2 < d2) expect(occupied.every((box) => separated({ ...added, x, y }, box))).toBe(false);
    }
  });

  it("uses rotated custom-chip bounds instead of its unrotated body or a generic chip size", () => {
    const chip = { id: "custom", name: "Eight inputs", isChip: true, notes: [], wires: [], parts: Array.from({ length: 8 }, (_, i) => ({ ...part(`in${i}`, "switch", 1), label: `I${i}`, y: i * 4 })) };
    automaticFixture([{ ...part("u", "chip", 1), rot: 1, props: { circuit: "custom" } }], { custom: chip });
    const occupied = partBounds(activeCircuit().parts[0]!, editor.get().project);
    expect(occupied.w).toBeGreaterThan(occupied.h);
    placeFromQuickAdd({ wx: occupied.x + occupied.w - 1, wy: occupied.y + occupied.h / 2, sx: 0, sy: 0 }, "not");
    expect(separated(partBounds(activeCircuit().parts.at(-1)!, editor.get().project), occupied)).toBe(true);
    const beforeChip = activeCircuit().parts.map((p) => partBounds(p, editor.get().project));
    placeFromQuickAdd({ wx: 4, wy: 4, sx: 0, sy: 0 }, "chip", "custom");
    const added = partBounds(activeCircuit().parts.at(-1)!, editor.get().project);
    for (const obstacle of beforeChip) expect(separated(added, obstacle)).toBe(true);
    expect(activeCircuit().parts[0]!.rot).toBe(1);
  });

  it("drops a part beside the one under it, and keeps wire-origin pin alignment exact", () => {
    automaticFixture([part("gate", "and", 1), { ...part("source", "switch", 1), x: -10 }]);
    const gate = partBounds(activeCircuit().parts[0]!, editor.get().project);
    const id = placeAt("not", gate.x + gate.w / 2, gate.y + gate.h / 2);
    expect(separated(partBounds(activeCircuit().parts.find((p) => p.id === id)!, editor.get().project), gate)).toBe(true);
    placeFromQuickAdd({ wx: 0, wy: 1, sx: 0, sy: 0, from: { part: "source", pin: "o", dir: "out" } }, "led");
    const added = activeCircuit().parts.at(-1)!;
    expect(added).toMatchObject({ x: 0, y: 0 });
    expect(activeCircuit().wires.at(-1)).toMatchObject({ from: { part: "source", pin: "o" }, to: { part: added.id, pin: "i" } });
  });
});
function fixture(): Project {
  return {
    id: "quick-wiring",
    name: "Quick wiring",
    main: "main",
    updatedAt: 1,
    circuits: {
      main: {
        id: "main",
        name: "Main",
        notes: [],
        parts: [part("byte", "number", 8), part("bit", "switch", 1), part("nibble", "probe", 4)],
        wires: [],
      },
    },
  };
}
beforeEach(() => {
  loadProject(fixture(), { fit: false });
  editor.set({ running: false, sound: false, locale: "en", toasts: [] });
  vi.mocked(sfx).mockClear();
});

describe("quick-add wiring", () => {
  it("prefers a matching-width input over an earlier incompatible input and aligns that actual pin", () => {
    engine.setInput("bit", 1);
    const before = editor.get().project;
    placeFromQuickAdd(
      { sx: 0, sy: 0, wx: 20, wy: 10, from: { part: "bit", pin: "o", dir: "out" } },
      "add",
    );
    const added = activeCircuit().parts.at(-1)!;
    expect(activeCircuit().wires).toMatchObject([
      { from: { part: "bit", pin: "o" }, to: { part: added.id, pin: "ci" } },
    ]);
    // The one-bit carry input is the lowest left port, after two four-bit data inputs.
    expect(added).toMatchObject({ x: 20, y: 5 });
    expect(engine.value(engine.netAt(added.id, "ci", "in"), 1)).toEqual({ v: 1, u: 0 });
    expect(editor.get().toasts).toEqual([]);
    expect(sfx).toHaveBeenCalledExactlyOnceWith("connect");
    const after = editor.get().project;
    expect(editor.get().past).toHaveLength(1);
    undo();
    expect(editor.get().project).toBe(before);
    redo();
    expect(editor.get().project).toBe(after);
    expect(engine.value(engine.netAt(added.id, "ci", "in"), 1)).toEqual({ v: 1, u: 0 });
  });

  it("keeps an incompatible new part but explains why it is unconnected, without a success sound", () => {
    const before = editor.get().project;
    placeFromQuickAdd(
      { sx: 0, sy: 0, wx: 20, wy: 10, from: { part: "byte", pin: "o", dir: "out" } },
      "led",
    );
    expect(activeCircuit().parts.at(-1)!.kind).toBe("led");
    expect(activeCircuit().wires).toEqual([]);
    expect(editor.get().toasts.at(-1)).toMatchObject({ tone: "warn" });
    expect(editor.get().toasts.at(-1)!.text).toMatch(/^Light added without a wire\..*8 bits.*1 bit/);
    expect(sfx).not.toHaveBeenCalled();
    expect(editor.get().quickAdd).toBeNull();
    undo();
    expect(editor.get().project).toBe(before);
  });

  it("uses current source direction rather than stale quick-add metadata", () => {
    placeFromQuickAdd(
      { sx: 0, sy: 0, wx: 20, wy: 10, from: { part: "nibble", pin: "i", dir: "out" } },
      "number",
    );
    const added = activeCircuit().parts.at(-1)!;
    expect(activeCircuit().wires).toMatchObject([
      { from: { part: added.id, pin: "o" }, to: { part: "nibble", pin: "i" } },
    ]);
    expect(editor.get().toasts).toEqual([]);
  });

  it("replaces an existing driver atomically and one Undo restores it together with prior history", () => {
    commit((circuit) => ({ ...circuit, name: "Keep this earlier edit" }));
    commit((circuit) => ({ ...circuit, parts: [...circuit.parts, { ...part("old", "number", 4), x: -12 }],
      wires: [{ id: "old-wire", from: { part: "old", pin: "o" }, to: { part: "nibble", pin: "i" } }] }));
    const before = editor.get().project;
    const past = editor.get().past.length;
    const observed: Project[] = [];
    let last = before;
    const unsubscribe = editor.subscribe(() => {
      const next = editor.get().project;
      if (next !== last) { observed.push(next); last = next; }
    });
    placeFromQuickAdd({ sx: 0, sy: 0, wx: -10, wy: 10, from: { part: "nibble", pin: "i", dir: "in" } }, "number");
    unsubscribe();
    const added = activeCircuit().parts.at(-1)!;
    expect(observed).toHaveLength(1);
    expect(activeCircuit().wires).toMatchObject([{ from: { part: added.id, pin: "o" }, to: { part: "nibble", pin: "i" } }]);
    expect(editor.get().past).toHaveLength(past + 1);
    const after = editor.get().project;
    undo();
    expect(editor.get().project).toBe(before);
    expect(activeCircuit().wires[0]!.id).toBe("old-wire");
    redo();
    expect(editor.get().project).toBe(after);
  });

  it("adds and connects a reusable chip with its boundary and restores both in one Redo", () => {
    const project = fixture();
    project.circuits.custom = { id: "custom", name: "Pass through", isChip: true, notes: [],
      parts: [{ ...part("input", "number", 4), label: "Data" }, { ...part("output", "probe", 4), x: 12, label: "Result" }],
      wires: [{ id: "inside", from: { part: "input", pin: "o" }, to: { part: "output", pin: "i" } }],
    };
    loadProject(project, { fit: false });
    const before = editor.get().project;
    placeFromQuickAdd({ sx: 0, sy: 0, wx: 20, wy: 10, from: { part: "nibble", pin: "i", dir: "in" } }, "chip", "custom");
    expect(activeCircuit().parts.at(-1)).toMatchObject({ kind: "chip", props: { circuit: "custom" } });
    expect(activeCircuit().wires).toHaveLength(1);
    expect(editor.get().past).toHaveLength(1);
    const after = editor.get().project;
    undo();
    expect(editor.get().project).toBe(before);
    redo();
    expect(editor.get().project).toBe(after);
    expect(activeCircuit().wires).toHaveLength(1);
    expect(editor.get().project.circuits.custom).toBe(project.circuits.custom);
  });

  it("does not create a dangling wire when the source disappeared while the picker was open", () => {
    placeFromQuickAdd(
      { sx: 0, sy: 0, wx: 20, wy: 10, from: { part: "removed", pin: "o", dir: "out" } },
      "led",
    );
    expect(activeCircuit().parts.at(-1)!.kind).toBe("led");
    expect(activeCircuit().wires).toEqual([]);
    expect(editor.get().toasts.at(-1)!.text).toContain("port is no longer available");
    expect(sfx).not.toHaveBeenCalled();
  });
});


describe("place a light on a signal", () => {
  it("previews and creates a connected light with a single undo, leaving the trunk intact", () => {
    const project = fixture();
    project.circuits.main!.parts = [{ ...part("s", "switch", 1), x: 0, y: 0 }, { ...part("y", "led", 1), x: 24, y: 0 }];
    project.circuits.main!.wires = [{ id: "trunk", from: { part: "s", pin: "o" }, to: { part: "y", pin: "i" } }];
    loadProject(project, { fit: false });
    editor.set({ view: "2d", placing: { kind: "led", rot: 0 }, camera: { x: 0, y: 0, zoom: 1 } });
    engine.setInput("s", 1);
    const before = editor.get().project;
    const preview = heldLanding(12, 1)!;
    expect(preview.branch?.point).toEqual({ x: 12, y: 1 });
    expect(preview.rotation).toBe(3);
    const id = placeHeldFree(12, 1)!;
    const added = activeCircuit().parts.find((p) => p.id === id)!;
    expect(added).toMatchObject({ x: preview.x, y: preview.y, rot: 3 });
    const terminal = placedPins(added, editor.get().project)[0]!;
    expect(terminal.pos.x).toBe(preview.branch!.point.x);
    expect(terminal.dir).toEqual({ x: 0, y: 1 });
    expect(activeCircuit().wires[0]).toBe(before.circuits.main!.wires[0]);
    const scene = buildScene(activeCircuit(), editor.get().project);
    expect(scene.wires.find((wire) => wire.wire.to.part === id)!.pts).toContainEqual(preview.branch!.point);
    expect(scene.junctions).toContainEqual(expect.objectContaining(preview.branch!.point));
    expect(engine.value(engine.netAt(id, "i", "in"), 1)).toMatchObject({ v: 1, u: 0 });
    undo(); expect(editor.get().project).toBe(before);
    editor.set({ placing: null });
  });
});


it("faces a light toward a vertical wire with a short horizontal stem", () => {
  const project = fixture();
  project.circuits.main!.parts = [{ ...part("s", "switch", 1), x: 0, y: 0 }, { ...part("y", "led", 1), x: 24, y: 20 }];
  project.circuits.main!.wires = [{ id: "trunk", from: { part: "s", pin: "o" }, to: { part: "y", pin: "i" } }];
  loadProject(project, { fit: false });
  editor.set({ view: "2d", placing: { kind: "led", rot: 0 }, camera: { x: 0, y: 0, zoom: 1 } });
  const route = buildScene(activeCircuit(), editor.get().project).wires[0]!.pts;
  const index = route.findIndex((point, i) => route[i + 1]?.x === point.x && Math.abs(route[i + 1]!.y - point.y) > 4);
  const a = route[index]!, b = route[index + 1]!;
  const preview = heldLanding(a.x, (a.y + b.y) / 2)!;
  expect(preview.branch).not.toBeNull();
  expect(preview.rotation).toBe(0);
  const id = placeHeldFree(a.x, (a.y + b.y) / 2)!;
  const terminal = placedPins(activeCircuit().parts.find((p) => p.id === id)!, editor.get().project)[0]!;
  expect(terminal.pos.y).toBe(preview.branch!.point.y);
  expect(terminal.pos.x - preview.branch!.point.x).toBe(2);
  editor.set({ placing: null });
});

it.each(["2d", "iso", "3d"] as const)("attaches a Display to the full bus in %s without changing other readers", (view) => {
  const project = fixture();
  project.circuits.main!.parts = [{ ...part("s", "number", 8), x: 0, y: 0 }, { ...part("y", "probe", 8), x: 24, y: 0 }];
  project.circuits.main!.wires = [{ id: "trunk", from: { part: "s", pin: "o" }, to: { part: "y", pin: "i" } }];
  loadProject(project, { fit: false });
  editor.set({ view, placing: { kind: "probe", rot: 0 }, camera: { x: 0, y: 0, zoom: 1 } });
  engine.setInput("s", 165);
  const before = editor.get().project;
  const preview = heldLanding(12, 1)!;
  expect(preview.props).toEqual({ bits: 8 });
  expect(preview.w).toBe(2); expect(preview.h).toBe(6);
  const id = placeHeldFree(12, 1)!;
  expect(activeCircuit().parts.find((p) => p.id === id)).toMatchObject({ props: expect.objectContaining({ bits: 8 }), rot: 3 });
  for (const reader of [id, "y"]) expect(engine.value(engine.netAt(reader, "i", "in"), 8)).toMatchObject({ v: 165, u: 0 });
  undo(); expect(editor.get().project).toBe(before);
  editor.set({ placing: null, view: "2d" });
});
