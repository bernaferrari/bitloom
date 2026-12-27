// @vitest-environment jsdom
import { beforeAll, describe, expect, it } from "vitest";
import type { Part, Project } from "../model/types";
import { chainPins, chipGlyph, chipUses, installChipVersions, makeChipNow, repeatPart, takeChipRename } from "./chipLoop";
import { electricalRevision } from "../sim/electrics";
import { changeKind, deleteSelection, moveChipPin, setProp, undo, activeCircuit, commit, editor, enterChip, exitChip, loadProject } from "./editor";
import { chipLoopText } from "./chipLoopCopy";

const part = (id: string, kind: string, x: number, y: number, label?: string, props: Part["props"] = {}): Part => ({ id, kind, x, y, rot: 0, props, ...(label ? { label } : {}) });

function halfAdder(): Project {
  return {
    id: "p_loop", name: "Loop", main: "m", updatedAt: 0,
    circuits: { m: { id: "m", name: "Main", notes: [{ id: "note", x: 12, y: 8, text: "hi", color: "#fde68a" }],
      parts: [part("a", "switch", 0, 0, "A"), part("b", "switch", 0, 6, "B"), part("x", "xor", 10, 0), part("n", "and", 10, 6), part("s", "led", 22, 0, "Sum"), part("c", "led", 22, 6, "Carry")],
      wires: [
        { id: "w1", from: { part: "a", pin: "o" }, to: { part: "x", pin: "i0" } },
        { id: "w2", from: { part: "b", pin: "o" }, to: { part: "x", pin: "i1" } },
        { id: "w3", from: { part: "a", pin: "o" }, to: { part: "n", pin: "i0" } },
        { id: "w4", from: { part: "b", pin: "o" }, to: { part: "n", pin: "i1" } },
        { id: "w5", from: { part: "x", pin: "o" }, to: { part: "s", pin: "i" } },
        { id: "w6", from: { part: "n", pin: "o" }, to: { part: "c", pin: "i" } },
      ] } },
  };
}

beforeAll(() => installChipVersions());

describe("the reusable-block loop", () => {
  it("makes a chip in one gesture, named after its outputs, as version 1", () => {
    loadProject(halfAdder());
    editor.set({ selection: ["x", "n"], locale: "en" });
    const id = makeChipNow()!;
    const chip = editor.get().project.circuits[id]!;
    expect(chip.name).toBe("Sum + Carry");
    expect(chip.versions?.map((v) => v.v)).toEqual([1]);
    expect(chip.versions![0]!.gates).toBe(2);
    expect(chipUses(editor.get().project, id)).toBe(1);
  });

  it("names a whole selection, lights included, after its own lights and hands the name field the keyboard", () => {
    loadProject(halfAdder());
    editor.set({ selection: ["a", "b", "x", "n", "s", "c"], locale: "en" });
    const id = makeChipNow()!;
    const chip = editor.get().project.circuits[id]!;
    expect(chip.name).toBe("Sum + Carry");
    expect(chip.glyph).toBe("SC");
    expect(takeChipRename(id)).toBe(true);
    expect(takeChipRename(id)).toBe(false);
  });

  it("keeps switches and lights outside on ⌘G of everything: the chip gets pins and they stay wired", () => {
    loadProject(halfAdder());
    editor.set({ selection: ["a", "b", "x", "n", "s", "c"], locale: "en" });
    const id = makeChipNow()!;
    const main = activeCircuit();
    const chipPart = main.parts.find((p) => p.kind === "chip")!;
    expect(main.parts.map((p) => p.id).filter((p) => p !== chipPart.id).sort()).toEqual(["a", "b", "c", "s"]);
    const pins = editor.get().project.circuits[id]!.parts.filter((p) => p.kind === "switch" || p.kind === "led");
    expect(pins).toHaveLength(4);
    // Every outside part is wired to the chip: nothing is left unplugged.
    for (const io of ["a", "b"]) expect(main.wires.some((w) => w.from.part === io && w.to.part === chipPart.id)).toBe(true);
    for (const io of ["s", "c"]) expect(main.wires.some((w) => w.from.part === chipPart.id && w.to.part === io)).toBe(true);
  });

  it("gives an isolated gate network usable input and output pins",()=>{
    const p=halfAdder();
    p.circuits.m!.parts=[part("a","and",1,0),part("b","not",10,0)];
    p.circuits.m!.wires=[{id:"ab",from:{part:"a",pin:"o"},to:{part:"b",pin:"i0"}}];
    loadProject(p);
    editor.set({selection:["a","b"]});
    const id=makeChipNow()!;
    const chip=editor.get().project.circuits[id]!;
    expect(chip.parts.filter(p=>p.kind==="switch")).toHaveLength(2);
    expect(chip.parts.filter(p=>p.kind==="led")).toHaveLength(1);
    expect(chip.wires).toHaveLength(4);
  });

  it("explains instead of making an empty chip when only switches and lights are selected", () => {
    loadProject(halfAdder());
    editor.set({ selection: ["a", "b", "s"], locale: "en", toasts: [] });
    const before = editor.get().project;
    expect(makeChipNow()).toBeNull();
    expect(editor.get().project).toBe(before);
    expect(editor.get().toasts.at(-1)).toMatchObject({ tone: "warn", text: chipLoopText("en", "onlyIo") });
  });

  it("puts a short name whole on the chip face and a longer one by its initials", () => {
    expect(chipGlyph("ALU")).toBe("ALU");
    expect(chipGlyph("Full adder")).toBe("FA");
    expect(chipGlyph("4-bit ripple adder")).toBe("4BRA");
    expect(chipGlyph("Accumulator")).toBe("ACCU");
  });

  it("records version 2 when you leave a chip whose inside changed, and every copy uses it", () => {
    loadProject(halfAdder());
    editor.set({ selection: ["x", "n"], locale: "en" });
    const id = makeChipNow()!;
    const instance = activeCircuit().parts.find((p) => p.kind === "chip")!;
    enterChip(instance.id);
    commit((c) => ({ ...c, parts: [...c.parts, part("extra", "not", 30, 30)] }));
    exitChip();
    const chip = editor.get().project.circuits[id]!;
    expect(chip.versions?.map((v) => v.v)).toEqual([1, 2]);
    expect(chip.versions![1]!.um2).toBeGreaterThan(chip.versions![0]!.um2);
    // Leaving again without changes adds nothing.
    enterChip(instance.id);
    exitChip();
    expect(editor.get().project.circuits[id]!.versions).toHaveLength(2);
  });

  it("chains an adder's Cout into the next Cin when repeating it, and avoids notes", () => {
    const project = halfAdder();
    project.circuits.m!.parts.push(part("add", "add", 12, 2, undefined, { bits: 1 }));
    loadProject(project);
    const adder = activeCircuit().parts.find((p) => p.id === "add")!;
    expect(chainPins(adder, editor.get().project).map((l) => `${l.fromLabel}→${l.toLabel}`)).toEqual(["Cout→Cin"]);
    expect(repeatPart("add", 4)).toBe(3);
    const c = activeCircuit();
    const copies = c.parts.filter((p) => p.kind === "add" && p.id !== "add");
    expect(copies).toHaveLength(3);
    expect(c.wires.filter((w) => w.from.pin === "co" && w.to.pin === "ci")).toHaveLength(3);
    // The note at (12, 8) is in the original column, so the stack moved right of it.
    expect(copies.every((copy) => copy.x !== 12)).toBe(true);
  });
});

it("publishes a complete chip in one edit and keeps every copy wired while rearranging its pins", () => {
  const initial = halfAdder();
  initial.circuits.m!.wires[4]!.label = "sum";
  loadProject(initial);
  editor.set({ selection: ["x", "n"] });
  const observed = new Set<Project>();
  const stop = editor.subscribe(() => observed.add(editor.get().project));
  const id = makeChipNow()!;
  stop();
  const project = editor.get().project;
  expect(observed).toEqual(new Set([project]));
  expect(project.circuits[id]!.versions).toHaveLength(1);
  expect(editor.get().past).toHaveLength(1);
  expect(activeCircuit().wires).toContainEqual(expect.objectContaining({ id: "w5", label: "sum" }));
  const instance = activeCircuit().parts.find((part) => part.kind === "chip")!;
  enterChip(instance.id);
  const revision = electricalRevision(project);
  const before = activeCircuit().parts.filter(p=>p.kind==="switch").map(p=>p.id);
  moveChipPin("inputs", 0, -1);
  expect(editor.get().past).toHaveLength(1);
  moveChipPin("inputs", 0, 1);
  expect(activeCircuit().pinOrder?.inputs).toEqual([...before].reverse());
  expect(editor.get().project.circuits.m).toBe(project.circuits.m);
  expect(electricalRevision(editor.get().project)).toBe(revision);
  setProp("x", "bits", 4);
  expect(electricalRevision(editor.get().project)).not.toBe(revision);
  undo();
  expect(electricalRevision(editor.get().project)).toBe(revision);
  undo();
  expect(activeCircuit().pinOrder).toBeUndefined();
  undo();
  expect(editor.get().project).toBe(initial);
});

it("removes only retired pins across all copies and restores them in one undo", () => {
  loadProject(halfAdder());
  editor.set({selection:["x","n"]});
  const id = makeChipNow()!;
  const main = activeCircuit();
  const first = main.parts.find(part=>part.kind==="chip")!;
  const second = {...first, id:"other", y:first.y+20};
  const input = main.wires.find(w=>w.from.part==="a")!;
  commit(c=>({...c,parts:[...c.parts,second],wires:[...c.wires,{...input,id:"copy",to:{...input.to,part:second.id}}]}));
  enterChip(first.id);
  moveChipPin("inputs",0,1);
  const before = editor.get();
  const pin = input.to.pin;
  for (const edit of [() => deleteSelection(), () => changeKind(pin,"led")]) {
    editor.set({selection:[pin]});
    edit();
    expect(editor.get().past.length).toBe(before.past.length+1);
    const changed = editor.get().project;
    expect(changed.circuits[id]!.pinOrder!.inputs).not.toContain(pin);
    expect(changed.circuits.m!.wires).toEqual(before.project.circuits.m!.wires.filter(w=>w.to.pin!==pin));
    undo();
    expect(editor.get().project).toBe(before.project);
  }
});
