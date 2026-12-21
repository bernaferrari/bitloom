// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { addFirstPixelDisplay, buildFirstPixelProject, FIRST_PIXEL_IDS as ids, hasFirstPixelDisplay } from "../game/firstPixel";
import { activeCircuit, commit, editor, engine, loadProject, redo, undo } from "./editor";
import { firstPixelCompleted, introduceFirstPixelDisplay, openFirstPixel } from "./firstPixelSession";
import { saveProject } from "./storage";

function connectLight() {
  commit((circuit) => ({ ...circuit, wires: [...circuit.wires, { id: "my-first-wire", from: { part: ids.signal, pin: "o" }, to: { part: ids.light, pin: "i" } }] }));
  engine.setInput(ids.signal, 1);
}

beforeEach(() => {
  editor.set({ screen: "home" });
  localStorage.clear();
  loadProject(buildFirstPixelProject(), { fit: false });
  editor.set({ running: false, slowmo: false, sound: false, selection: [], camera: { x: 15, y: 30, zoom: 1.2 } });
});

describe("first pixel's explicit next discovery", () => {
  it("adds display apparatus in one Undo step while keeping the working first circuit and runtime", () => {
    connectLight();
    editor.set({ selection: [ids.signal] });
    const before = editor.get();
    const first = activeCircuit();
    expect(introduceFirstPixelDisplay(before.project.id)).toBe(true);
    expect(editor.get().project.id).toBe(before.project.id);
    expect(editor.get().past).toHaveLength(before.past.length + 1);
    expect(activeCircuit().parts.slice(0, 2)).toEqual(first.parts);
    expect(activeCircuit().wires[0]).toBe(first.wires[0]);
    expect(engine.getInput(ids.signal)).toBe(1);
    expect(editor.get().camera).toBe(before.camera);
    expect(editor.get().selection).toEqual([]);
    expect(firstPixelCompleted()).toBe(false);
    const expanded = editor.get().project;
    undo();
    expect(editor.get().project).toBe(before.project);
    expect(activeCircuit().parts).toHaveLength(2);
    expect(engine.getInput(ids.signal)).toBe(1);
    redo();
    expect(editor.get().project).toBe(expanded);
    expect(hasFirstPixelDisplay(activeCircuit())).toBe(true);
    expect(engine.getInput(ids.signal)).toBe(1);
  });

  it("does not add apparatus through a stale control, on a different sheet, or with a broken first wire", () => {
    const id = editor.get().project.id;
    expect(introduceFirstPixelDisplay(id)).toBe(false);
    connectLight();
    expect(introduceFirstPixelDisplay("different-project")).toBe(false);
    editor.set({ active: "other" });
    expect(introduceFirstPixelDisplay(id)).toBe(false);
    editor.set({ active: editor.get().project.main });
    commit((circuit) => ({ ...circuit, wires: [] }));
    const before = editor.get();
    expect(introduceFirstPixelDisplay(id)).toBe(false);
    expect(editor.get().project).toBe(before.project);
    expect(editor.get().past).toBe(before.past);
  });

  it("does not duplicate a display or repair a learner's edited apparatus through Continue", () => {
    connectLight();
    const id = editor.get().project.id;
    expect(introduceFirstPixelDisplay(id)).toBe(true);
    commit((circuit) => ({ ...circuit, parts: circuit.parts.filter((part) => part.id !== ids.screen) }));
    const before = editor.get();
    expect(introduceFirstPixelDisplay(id)).toBe(false);
    expect(editor.get().project).toBe(before.project);
    expect(activeCircuit().parts).toHaveLength(5);
  });

  it("reopens a saved two-part beginning without introducing apparatus or replacing the learner's wire", () => {
    connectLight();
    const saved = editor.get().project;
    saveProject(saved);
    editor.set({ screen: "home" });
    openFirstPixel();
    expect(editor.get().project.id).toBe(saved.id);
    expect(activeCircuit().parts).toHaveLength(2);
    expect(activeCircuit().wires).toEqual(saved.circuits[saved.main]!.wires);
    expect(hasFirstPixelDisplay(activeCircuit())).toBe(false);
  });

  it("reopens an old six-part save with its edits intact", () => {
    const project = buildFirstPixelProject();
    project.name = "My first machine";
    project.circuits[project.main] = addFirstPixelDisplay(project.circuits[project.main]!);
    project.circuits[project.main]!.parts[2]!.x += 8;
    saveProject(project);
    openFirstPixel();
    expect(editor.get().project.id).toBe(project.id);
    expect(editor.get().project.name).toBe(project.name);
    expect(activeCircuit()).toEqual(project.circuits[project.main]);
    expect(hasFirstPixelDisplay(activeCircuit())).toBe(true);
  });
});

it("preserves the first pixel and packages a working code lock without changing its truth table", async () => {
  const { FIRST_CONTROLLER_IDS: lock, startFirstController, packageFirstController } = await import("./firstPixelSession");
  const { loadStored } = await import("./storage");
  connectLight();
  const original = editor.get().project;
  expect(startFirstController("stale")).toBe(false);
  expect(startFirstController(original.id)).toBe(true);
  expect(loadStored(original.id)?.circuits).toEqual(original.circuits);
  const projectId = editor.get().project.id;
  const check = () => {
    for (let code = 0; code < 8; code++) {
      engine.setInput(lock.a, (code >> 2) & 1);
      engine.setInput(lock.b, (code >> 1) & 1);
      engine.setInput(lock.c, code & 1);
      expect(engine.value(engine.netAt(lock.output, "i", "in"), 1)).toMatchObject({ v: code === 5 ? 1 : 0, u: 0 });
    }
  };
  check();
  expect(packageFirstController(projectId)).toBeNull();
  engine.setInput(lock.b, 0);
  const before = editor.get().project;
  const history = editor.get().past.length;
  const chipId = packageFirstController(projectId);
  expect(chipId).toBeTruthy();
  expect(editor.get().past).toHaveLength(history + 1);
  expect(activeCircuit().parts.filter(part => part.kind === "chip")).toHaveLength(1);
  expect(activeCircuit().parts.filter(part => part.kind === "switch")).toHaveLength(3);
  check();
  undo();
  expect(editor.get().project).toBe(before);
  check();
});

it("does not leave the lesson when saving the original fails", async () => {
  const { vi } = await import("vitest");
  const { startFirstController } = await import("./firstPixelSession");
  const before = editor.get().project;
  const failure = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("full"); });
  try {
    expect(startFirstController(before.id)).toBe(false);
    expect(editor.get().project).toBe(before);
  } finally { failure.mockRestore(); }
});
