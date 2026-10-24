import { beforeEach, describe, expect, it } from "vitest";
import type { Circuit, Part, Project, Wire } from "../model/types";
import { LOCALES } from "../i18n";
import {
  activeCircuit,
  copySelection,
  deleteChipDefinition,
  deleteSelection,
  duplicateSelection,
  editor,
  emptyProject,
  enterChip,
  engine,
  loadProject,
  openCircuit,
  paste,
  redo,
  setProp,
  setLabel,
  undo,
} from "./editor";
import { captureSelection, preparePaste } from "./clipboard";
import { partBounds } from "../model/geometry";
import { recursivePasteWarning } from "./clipboardCopy";

const part = (id: string, kind: string, props: Part["props"] = {}): Part => ({ id, kind, x: 4, y: 6, rot: 0, props });
const wire = (id: string, a: string, ap: string, b: string, bp: string): Wire => ({ id, from: { part: a, pin: ap }, to: { part: b, pin: bp } });
const circuit = (id: string, parts: Part[], wires: Wire[] = []): Circuit => ({ id, name: id, parts, wires, notes: [], isChip: true });

function fixture(): Project {
  const project = emptyProject("Clipboard source");
  project.circuits[project.main] = {
    ...project.circuits[project.main]!,
    parts: [part("a", "switch"), part("u", "chip", { circuit: "inverter" }), part("y", "led")],
    wires: [wire("a-u", "a", "o", "u", "i"), wire("u-y", "u", "o", "y", "i")],
    notes: [{ id: "note", x: 2, y: 3, text: "Inverter from NAND", color: "#ffeeaa" }],
  };
  project.circuits.inverter = circuit("inverter", [part("i", "switch"), part("gate", "chip", { circuit: "nand" }), part("o", "led")], [
    wire("a", "i", "o", "gate", "a"), wire("b", "i", "o", "gate", "b"), wire("y", "gate", "y", "o", "i"),
  ]);
  project.circuits.nand = circuit("nand", [part("a", "switch"), part("b", "switch"), part("g", "nand"), part("y", "led")], [
    wire("a", "a", "o", "g", "i0"), wire("b", "b", "o", "g", "i1"), wire("y", "g", "o", "y", "i"),
  ]);
  project.circuits.unrelated = circuit("unrelated", [part("spare", "or")]);
  return project;
}

function select(...ids: string[]) {
  editor.set({ selection: ids });
}

function copiedLightValue() {
  const light = activeCircuit().parts.filter((p) => p.kind === "led").at(-1)!;
  return engine.value(engine.netAt(light.id, "i", "in"), 1);
}

beforeEach(() => loadProject(fixture(), { fit: false }));

describe("copy and duplicate preserve a useful clipboard", () => {
  it("keeps the explicit copy while duplicating and Alt-duplicating another part", () => {
    select("a");
    expect(copySelection()).toBe(1);
    select("y");
    duplicateSelection();
    expect(activeCircuit().parts.at(-1)!.kind).toBe("led");
    duplicateSelection(0);
    expect(activeCircuit().parts.at(-1)!.kind).toBe("led");
    paste();
    // The copy of "a" would land on "a" itself, so it slides to the nearest clear spot.
    const pasted = activeCircuit().parts.at(-1)!;
    expect(pasted.kind).toBe("switch");
    const original = partBounds(activeCircuit().parts.find((p) => p.id === "a")!, editor.get().project);
    const box = partBounds(pasted, editor.get().project);
    expect(box.x >= original.x + original.w || box.y >= original.y + original.h || box.x + box.w <= original.x || box.y + box.h <= original.y).toBe(true);
  });

  it("keeps the last copy when there is nothing reusable selected, without creating history", () => {
    select("a");
    copySelection();
    const before = editor.get().project;
    select("a-u");
    expect(copySelection()).toBe(0);
    duplicateSelection();
    select();
    expect(copySelection()).toBe(0);
    expect(editor.get().project).toBe(before);
    expect(editor.get().past).toEqual([]);
    paste();
    expect(activeCircuit().parts.at(-1)!.kind).toBe("switch");
  });

  it("duplicates connected parts and notes with independent identities and shifted manual routes in one undo", () => {
    const original = editor.get().project;
    original.circuits[original.main]!.parts[0]!.locked = true;
    original.circuits[original.main]!.wires[0]!.via = [{ x: 12, y: 8 }, { x: 12, y: 14 }];
    select("a", "u", "note");
    duplicateSelection();
    const c = activeCircuit();
    const copied = c.parts.slice(-2);
    expect(copied.every((p) => !["a", "u"].includes(p.id) && !p.locked)).toBe(true);
    const connection = c.wires.at(-1)!;
    expect(connection.from.part).toBe(copied[0]!.id);
    expect(connection.to.part).toBe(copied[1]!.id);
    // The duplicate lands clear of the original; routes and notes move with it as one block.
    const dx = copied[0]!.x - 4, dy = copied[0]!.y - 6;
    expect(copied[1]).toMatchObject({ x: 4 + dx, y: 6 + dy });
    expect(connection.via).toEqual([{ x: 12 + dx, y: 8 + dy }, { x: 12 + dx, y: 14 + dy }]);
    expect(c.notes.at(-1)).toMatchObject({ x: 2 + dx, y: 3 + dy, text: "Inverter from NAND" });
    expect(editor.get().selection).toEqual([...copied.map((p) => p.id), c.notes.at(-1)!.id]);
    expect(editor.get().past).toHaveLength(1);
    undo();
    expect(editor.get().project).toBe(original);
    redo();
    expect(activeCircuit()).toBe(c);
  });
});

describe("reusable chips survive paste between projects", () => {
  it("imports only the complete reachable graph, preserves boundaries and behavior, and undoes everything together", () => {
    select("a", "u", "y", "note");
    copySelection();
    const destination = emptyProject("Destination");
    // An unrelated local chip with the same ID must remain authoritative.
    destination.circuits.inverter = circuit("inverter", [part("local", "or")]);
    loadProject(destination, { fit: false });
    paste();
    const imported = editor.get().project;
    expect(imported.circuits.inverter).toBe(destination.circuits.inverter);
    expect(Object.values(imported.circuits).map((c) => c.name).sort()).toEqual(["Main", "inverter", "inverter", "nand"]);
    const chip = activeCircuit().parts.find((p) => p.kind === "chip")!;
    expect(chip.props.circuit).not.toBe("inverter");
    const inner = imported.circuits[String(chip.props.circuit)]!;
    const nested = inner.parts.find((p) => p.kind === "chip")!;
    expect(imported.circuits[String(nested.props.circuit)]!.name).toBe("nand");
    expect(copiedLightValue()).toEqual({ v: 1, u: 0 });
    engine.setInput(activeCircuit().parts.find((p) => p.kind === "switch")!.id, 1);
    expect(copiedLightValue()).toEqual({ v: 0, u: 0 });
    expect(editor.get().past).toHaveLength(1);
    undo();
    expect(editor.get().project).toBe(destination);
    redo();
    expect(editor.get().project).toBe(imported);
    expect(copiedLightValue().u).toBe(0);
  });

  it("reuses the newly imported definitions on repeated paste, including after undoing the first paste", () => {
    select("u");
    copySelection();
    loadProject(emptyProject(), { fit: false });
    paste();
    const first = activeCircuit().parts[0]!;
    const ids = Object.keys(editor.get().project.circuits);
    paste();
    expect(activeCircuit().parts[1]!.props.circuit).toBe(first.props.circuit);
    expect(Object.keys(editor.get().project.circuits)).toEqual(ids);
    undo();
    undo();
    paste();
    const restored = activeCircuit().parts[0]!;
    expect(editor.get().project.circuits[String(restored.props.circuit)]!.name).toBe("inverter");
    expect(Object.keys(editor.get().project.circuits)).toHaveLength(3);
  });

  it("uses current local definitions in the same project and captures new nested dependencies for the next project", () => {
    select("a", "u", "y");
    copySelection();
    const current = editor.get().project;
    const renamed = circuit("new-child", [part("a", "switch"), part("b", "switch"), part("g", "and"), part("y", "led")], current.circuits.nand!.wires);
    editor.set({ project: { ...current, circuits: { ...current.circuits, "new-child": renamed, inverter: { ...current.circuits.inverter!, parts: current.circuits.inverter!.parts.map((p) => p.kind === "chip" ? { ...p, props: { circuit: "new-child" } } : p) } } } });
    paste();
    expect(activeCircuit().parts.at(-2)!.props.circuit).toBe("inverter");
    expect(copiedLightValue()).toEqual({ v: 0, u: 0 });
    const ids = Object.keys(editor.get().project.circuits);
    expect(ids).toHaveLength(5);
    loadProject(emptyProject(), { fit: false });
    paste();
    expect(Object.values(editor.get().project.circuits).map((c) => c.name).sort()).toEqual(["Main", "inverter", "new-child"]);
    expect(copiedLightValue()).toEqual({ v: 0, u: 0 });
  });

  it("keeps copied chip internals as a snapshot when the source is edited before changing projects", () => {
    select("a", "u", "y");
    copySelection();
    editor.set({ active: "nand" });
    setProp("g", "inputs", 3);
    const next = emptyProject();
    loadProject(next, { fit: false });
    paste();
    const nand = Object.values(editor.get().project.circuits).find((c) => c.name === "nand")!;
    expect(nand.parts.find((p) => p.id === "g")!.props.inputs).toBeUndefined();
    expect(copiedLightValue()).toEqual({ v: 1, u: 0 });
  });

  it("keeps the live local chip when an old nested dependency has been removed", () => {
    select("a", "u", "y");
    copySelection();
    const current = editor.get().project;
    const { nand: _removed, ...circuits } = current.circuits;
    circuits.inverter = circuit("inverter", [part("i", "switch"), part("gate", "not"), part("o", "led")], [
      wire("i", "i", "o", "gate", "i0"), wire("o", "gate", "o", "o", "i"),
    ]);
    editor.set({ project: { ...current, circuits } });
    paste();
    expect(activeCircuit().parts.at(-2)!.props.circuit).toBe("inverter");
    expect(editor.get().project.circuits.inverter).toBe(circuits.inverter);
    expect(Object.keys(editor.get().project.circuits)).toHaveLength(3);
    expect(copiedLightValue()).toEqual({ v: 1, u: 0 });
    loadProject(emptyProject(), { fit: false });
    paste();
    expect(Object.values(editor.get().project.circuits).map((c) => c.name).sort()).toEqual(["Main", "inverter"]);
    expect(copiedLightValue()).toEqual({ v: 1, u: 0 });
  });

  it("restores copied chip definitions if the source instance and its definitions were removed", () => {
    select("a", "u", "y");
    copySelection();
    deleteSelection();
    const { inverter: _inverter, nand: _nand, ...remaining } = editor.get().project.circuits;
    editor.set((s) => ({ project: { ...s.project, circuits: remaining } }));
    paste();
    expect(copiedLightValue()).toEqual({ v: 1, u: 0 });
  });

  it("reuses each live root while restoring only a removed root and its missing nested definitions", () => {
    const source = editor.get().project;
    const retired = circuit("retired", [part("nested", "chip", { circuit: "nand" })]);
    editor.set({ project: { ...source, circuits: { ...source.circuits, retired, [source.main]: { ...source.circuits[source.main]!, parts: [...source.circuits[source.main]!.parts, part("second", "chip", { circuit: "retired" })] } } } });
    select("a", "u", "y", "second");
    copySelection();
    const liveRoot = circuit("inverter", [part("i", "switch"), part("gate", "not"), part("o", "led")], [
      wire("i", "i", "o", "gate", "i0"), wire("o", "gate", "o", "o", "i"),
    ]);
    const current = editor.get().project;
    const { nand: _nand, retired: _retired, ...remaining } = current.circuits;
    // Only the live root remains in the workspace; the other root and its child were removed.
    remaining[current.main] = { ...remaining[current.main]!, parts: remaining[current.main]!.parts.filter((p) => p.id !== "second") };
    remaining.inverter = liveRoot;
    editor.set({ project: { ...current, circuits: remaining } });
    paste();
    const copied = activeCircuit().parts.slice(-4);
    expect(copied[1]!.props.circuit).toBe("inverter");
    expect(editor.get().project.circuits.inverter).toBe(liveRoot);
    const restoredId = String(copied[3]!.props.circuit);
    expect(restoredId).not.toBe("retired");
    const restored = editor.get().project.circuits[restoredId]!;
    const nestedId = String(restored.parts[0]!.props.circuit);
    expect(nestedId).not.toBe("nand");
    expect(editor.get().project.circuits[nestedId]!.name).toBe("nand");
    expect(editor.get().project.circuits.nand).toBeUndefined();
    expect(editor.get().project.circuits.retired).toBeUndefined();
    expect(Object.keys(editor.get().project.circuits)).toHaveLength(5);
    expect(copiedLightValue()).toEqual({ v: 1, u: 0 });
  });

  it("collects recursive references once and rewrites them consistently without traversing forever", () => {
    const project = emptyProject();
    project.circuits[project.main]!.parts = [part("u", "chip", { circuit: "self" })];
    project.circuits.self = circuit("self", [part("loop", "chip", { circuit: "self" })]);
    const snapshot = captureSelection(project, project.circuits[project.main]!, ["u"])!;
    const destination = emptyProject();
    const result = preparePaste(snapshot, destination, 2);
    expect(Object.keys(result.circuits)).toHaveLength(1);
    const id = String(result.parts[0]!.props.circuit);
    expect(result.circuits[id]!.parts[0]!.props.circuit).toBe(id);
  });
});

describe("paste protects chip composition", () => {
  it.each(LOCALES)("rejects a whole direct self-paste without changing history or the clipboard in $name", ({ id: locale }) => {
    editor.set({ locale, toasts: [] });
    select("a", "u", "note");
    copySelection();
    enterChip("u");
    select("i");
    setLabel("gate", "Temporary label");
    undo();
    const before = editor.get();
    expect(before.future).toHaveLength(1);
    paste();
    const blocked = editor.get();
    expect(blocked.project).toBe(before.project);
    expect(blocked.selection).toBe(before.selection);
    expect(blocked.past).toBe(before.past);
    expect(blocked.future).toBe(before.future);
    expect(blocked.toasts.at(-1)).toMatchObject({ tone: "warn", text: recursivePasteWarning(locale) });
    openCircuit(blocked.project.main);
    paste();
    expect(activeCircuit().parts).toHaveLength(5);
    // A rejected paste must not advance the clipboard's cascading offset or replace its content.
    const [sw, chip] = activeCircuit().parts.slice(-2);
    expect(sw).toMatchObject({ kind: "switch" });
    expect(chip).toMatchObject({ kind: "chip", x: sw!.x, y: sw!.y, props: { circuit: "inverter" } });
    expect(activeCircuit().notes).toHaveLength(2);
    expect(editor.get().past).toHaveLength(1);
    undo();
    expect(editor.get().project).toBe(before.project);
  });

  it("rejects an ancestor chip inside its nested child through actual navigation and paste", () => {
    select("u");
    copySelection();
    enterChip("u");
    enterChip("gate");
    expect(editor.get().active).toBe("nand");
    select("g");
    const before = editor.get();
    paste();
    expect(editor.get().project).toBe(before.project);
    expect(editor.get().selection).toBe(before.selection);
    expect(editor.get().past).toBe(before.past);
    expect(editor.get().future).toBe(before.future);
    openCircuit(before.project.main);
    paste();
    expect(activeCircuit().parts.at(-1)!.props.circuit).toBe("inverter");
  });

  it("accepts an imported root whose old ID equals the destination's active circuit after re-keying", () => {
    select("a", "u", "y");
    copySelection();
    const destination: Project = {
      id: "independent-destination", name: "Independent inverter", main: "inverter", updatedAt: 1,
      circuits: { inverter: circuit("inverter", [part("kept", "or")]) },
    };
    loadProject(destination, { fit: false });
    paste();
    expect(activeCircuit().parts).toHaveLength(4);
    const imported = activeCircuit().parts.find((p) => p.kind === "chip")!;
    expect(imported.props.circuit).not.toBe("inverter");
    expect(copiedLightValue()).toEqual({ v: 1, u: 0 });
    undo();
    expect(editor.get().project).toBe(destination);
    redo();
    expect(activeCircuit().parts).toHaveLength(4);
    expect(copiedLightValue()).toEqual({ v: 1, u: 0 });
  });

  it("rejects restoring a removed root inside its still-live shared child, before importing definitions", () => {
    select("u");
    copySelection();
    deleteSelection();
    expect(deleteChipDefinition("inverter")).toBe(true);
    openCircuit("nand");
    select("g");
    const before = editor.get();
    paste();
    expect(editor.get().project).toBe(before.project);
    expect(editor.get().selection).toBe(before.selection);
    expect(editor.get().past).toBe(before.past);
    expect(editor.get().future).toBe(before.future);
    expect(Object.keys(editor.get().project.circuits)).toEqual(Object.keys(before.project.circuits));
  });
});

describe("paste placement", () => {
  it("moves the whole pasted block where the placement says, as one step", () => {
    const project = emptyProject("Paste");
    project.circuits[project.main]!.parts.push({ id: "g", kind: "and", x: 4, y: 6, rot: 0, props: {} });
    loadProject(project);
    editor.set({ selection: ["g"] });
    copySelection();
    let seen: { x0: number; y0: number } | null = null;
    paste(2, (bounds) => {
      seen = bounds;
      return { dx: 40, dy: -3 };
    });
    expect(seen).toMatchObject({ x0: 6, y0: 8 });
    const pasted = activeCircuit().parts.find((part) => part.id === editor.get().selection[0])!;
    expect({ x: pasted.x, y: pasted.y }).toEqual({ x: 46, y: 5 });
    expect(editor.get().past).toHaveLength(1);
  });
});

describe("the system clipboard carries a copy between tabs and windows", () => {
  it("round-trips a copy with its chip definitions through text", async () => {
    const { decodeClipboard, encodeClipboard, CLIPBOARD_MARKER } = await import("./clipboard");
    const { readProject } = await import("./share");
    loadProject(fixture());
    const source = editor.get().project;
    const clip = captureSelection(source, activeCircuit(), activeCircuit().parts.map((p) => p.id))!;
    const text = encodeClipboard(clip, "pt");
    const raw = JSON.parse(text) as { forge: string; summary: string };
    expect(raw.forge).toBe(CLIPBOARD_MARKER);
    expect(raw.summary).toContain("Forge");
    const back = decodeClipboard(text, readProject)!;
    expect(back.project).toBe(clip.project);
    expect(back.parts.map((p) => p.id)).toEqual(clip.parts.map((p) => p.id));
    expect(back.wires).toHaveLength(clip.wires.length);
    expect(Object.keys(back.circuits).sort()).toEqual(Object.keys(clip.circuits).sort());
  });

  it("refuses anything that is not exactly a Forge copy", async () => {
    const { decodeClipboard, encodeClipboard } = await import("./clipboard");
    const { readProject } = await import("./share");
    loadProject(fixture());
    const clip = captureSelection(editor.get().project, activeCircuit(), activeCircuit().parts.map((p) => p.id))!;
    const good = JSON.parse(encodeClipboard(clip)) as Record<string, unknown>;
    const bad = (patch: Record<string, unknown>) => decodeClipboard(JSON.stringify({ ...good, ...patch }), readProject);
    expect(decodeClipboard("hello", readProject)).toBeNull();
    expect(decodeClipboard('{"forge":"forge-selection"', readProject)).toBeNull();
    expect(decodeClipboard("[1,2]", readProject)).toBeNull();
    expect(bad({ forge: "other" })).toBeNull();
    expect(bad({ v: 2 })).toBeNull();
    expect(bad({ parts: "nope" })).toBeNull();
    expect(bad({ parts: [], notes: [] })).toBeNull();
    expect(bad({ parts: [{ id: "x", kind: "warp-drive", x: 0, y: 0 }] })).toBeNull();
    expect(bad({ parts: [{ id: "x", kind: "and", x: Infinity, y: 0 }] })).toBeNull();
    expect(bad({ wires: [{ id: "w", from: { part: "ghost", pin: "o" }, to: { part: "nobody", pin: "i" } }] })).toBeNull();
    expect(bad({ circuits: [] })).toBeNull();
    expect(bad({ project: 7 })).toBeNull();
    // A chip that arrives without its definition can't be built.
    expect(bad({ circuits: {} })).toBeNull();
  });
});
