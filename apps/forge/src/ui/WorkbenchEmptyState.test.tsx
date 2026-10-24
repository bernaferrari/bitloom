// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LOCALES } from "../i18n";
import { editor, engine, emptyCircuit, emptyProject, loadProject, openCircuit, redo, undo } from "../state/editor";
import { WorkbenchEmptyState } from "./WorkbenchEmptyState";
import { workbenchEntryCopy } from "./workbenchEntryCopy";

let root: Root, host: HTMLDivElement;
const onAllParts = vi.fn();
const button = (name: string) => [...host.querySelectorAll<HTMLButtonElement>("button")].find((item) => item.getAttribute("aria-label") === name)!;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.useFakeTimers(); localStorage.clear();
  const project = emptyProject("A blank machine"), chip = { ...emptyCircuit("Reusable chip"), id: "reusable", isChip: true };
  project.circuits[chip.id] = chip;
  loadProject(project, { fit: false });
  editor.set({ locale: "en", view: "2d", running: false, slowmo: false, sound: false });
  host = document.createElement("div"); document.body.append(host); root = createRoot(host);
  onAllParts.mockReset();
  act(() => root.render(<WorkbenchEmptyState onAllParts={onAllParts} />));
});
afterEach(() => {
  act(() => root.unmount()); host.remove();
  editor.set({ screen: "home" }); vi.clearAllTimers(); vi.useRealTimers(); vi.unstubAllGlobals();
});

describe("an empty, usable workbench", () => {
  it.each(LOCALES)("keeps the invitation and optional starters understandable in $name", ({ id }) => {
    act(() => editor.set({ locale: id }));
    expect(host.querySelector("h3")?.textContent).toBe(workbenchEntryCopy(id, "title"));
    const starter = button(workbenchEntryCopy(id, "starter"));
    expect(document.getElementById(starter.getAttribute("aria-describedby")!)?.textContent).toBe(workbenchEntryCopy(id, "andHint"));
    for (const key of ["lamp", "blink"] as const) expect(button(workbenchEntryCopy(id, key))).toBeTruthy();
    expect(host.querySelector(".cs-workbench-starter-sketch")?.getAttribute("aria-hidden")).toBe("true");
    expect(editor.get().project.circuits[editor.get().active]!.parts).toHaveLength(0);
    expect(editor.get().past).toHaveLength(0);
  });

  it("opens the parts catalog without changing the blank document or camera", () => {
    const before = editor.get();
    act(() => [...host.querySelectorAll<HTMLButtonElement>("button")].find((item) => item.textContent === "Browse all parts")!.click());
    expect(onAllParts).toHaveBeenCalledTimes(1);
    expect(editor.get().project).toBe(before.project);
    expect(editor.get().camera).toBe(before.camera);
    expect(editor.get().past).toBe(before.past);
  });

  it("adds a working AND example once, preserves the project, and returns to blank with one Undo", () => {
    const original = editor.get().project, chip = original.circuits.reusable;
    const start = button("Try an AND circuit");
    act(() => { start.click(); start.click(); });
    const state = editor.get(), circuit = state.project.circuits[state.active]!;
    expect(state.project.id).toBe(original.id);
    expect(state.project.name).toBe(original.name);
    expect(state.project.circuits.reusable).toBe(chip);
    expect(state.past).toHaveLength(1);
    expect(circuit.parts).toHaveLength(4);
    expect(circuit.wires).toHaveLength(3);
    const a = circuit.parts.find((part) => part.label === "A")!, b = circuit.parts.find((part) => part.label === "B")!, light = circuit.parts.find((part) => part.kind === "led")!;
    for (const [av, bv, expected] of [[0, 0, 0], [0, 1, 0], [1, 0, 0], [1, 1, 1]]) {
      engine.setInput(a.id, av!); engine.setInput(b.id, bv!);
      expect(engine.value(engine.netAt(light.id, "i", "in"), 1)).toEqual({ v: expected, u: 0 });
    }
    act(() => undo());
    expect(editor.get().project).toBe(original);
    expect(host.querySelector("section")).not.toBeNull();
    act(() => redo());
    expect(editor.get().project.circuits[state.active]!.parts).toHaveLength(4);
    expect(editor.get().project.circuits.reusable).toBe(chip);
  });

  it("ignores a queued starter activation after a different project opens", () => {
    const start = button("Try an AND circuit"), other = emptyProject("Another project");
    act(() => { loadProject(other, { fit: false }); start.click(); });
    expect(editor.get().project).toBe(other);
    expect(other.circuits[other.main]!.parts).toHaveLength(0);
    expect(editor.get().past).toHaveLength(0);
  });

  it("ignores a queued starter activation after another sheet in the same project opens", () => {
    const project = editor.get().project, other = emptyCircuit("Other sheet");
    act(() => editor.set({ project: { ...project, circuits: { ...project.circuits, [other.id]: other } } }));
    const start = button("Try an AND circuit");
    act(() => { openCircuit(other.id); start.click(); });
    expect(editor.get().active).toBe(other.id);
    expect(editor.get().project.circuits[other.id]!.parts).toHaveLength(0);
    expect(editor.get().past).toHaveLength(0);
  });

  it("does not apply a queued starter after leaving the editor", () => {
    const start = button("Try an AND circuit"), before = editor.get().project;
    act(() => { editor.set({ screen: "home" }); start.click(); });
    expect(editor.get().project).toBe(before);
    expect(editor.get().past).toHaveLength(0);
  });

  it("does not seed behind an open part picker", () => {
    const start = button("Try an AND circuit"), before = editor.get().project;
    act(() => { editor.set({ quickAdd: { sx: 0, sy: 0, wx: 0, wy: 0 } }); start.click(); });
    expect(editor.get().project).toBe(before);
  });

  it("starts a working light switch in one undoable step", () => {
    act(() => button("Light switch").click());
    const circuit = editor.get().project.circuits[editor.get().active]!;
    expect(circuit.parts.map((part) => part.kind)).toEqual(["switch", "led"]);
    expect(circuit.wires).toHaveLength(1);
    expect(editor.get().past).toHaveLength(1);
  });
});

describe("a blank board after the blueprint arc", () => {
  const fa = { ...emptyCircuit("Full adder"), id: "c_fa", isChip: true };
  const solvedUpgrade = () => {
    const main = { ...emptyCircuit("Main"), id: "c_main", parts: [0, 1, 2, 3].map((i) => ({ id: `fa${i}`, kind: "chip", x: 0, y: i * 10, rot: 0 as const, props: { circuit: "c_fa" } })) };
    localStorage.setItem("forge:progress", JSON.stringify({ upgrade: { best: 8, solvedAt: 1, main: "c_main", circuits: { c_main: main, c_fa: fa } } }));
    act(() => root.render(<WorkbenchEmptyState onAllParts={onAllParts} />));
    act(() => editor.set({ locale: "en" }));
  };

  it("offers starters that use the loop, your own chip first", () => {
    solvedUpgrade();
    expect(host.querySelector("h3")?.textContent).toBe(workbenchEntryCopy("en", "loopTitle"));
    for (const key of ["adder8", "halfChip", "counter"] as const) expect(button(workbenchEntryCopy("en", key)), key).toBeTruthy();
    expect(document.getElementById(button("8-bit adder").getAttribute("aria-describedby")!)?.textContent).toBe("Your Full adder chip, selected. Repeat it ×8.");
  });

  it("brings your chip along, one copy placed and selected, in one undoable step", () => {
    solvedUpgrade();
    act(() => button("8-bit adder").click());
    const s = editor.get(), circuit = s.project.circuits[s.active]!;
    expect(s.project.circuits.c_fa?.name).toBe("Full adder");
    expect(circuit.parts.map((part) => part.kind)).toEqual(["chip"]);
    expect(s.selection).toEqual([circuit.parts[0]!.id]);
    expect(s.past).toHaveLength(1);
    act(() => undo());
    expect(editor.get().project.circuits.c_fa).toBeUndefined();
  });

  it("hands over a half adder with its gates selected, one ⌘G from a chip", () => {
    solvedUpgrade();
    act(() => button("Your next chip").click());
    const s = editor.get(), circuit = s.project.circuits[s.active]!;
    expect(s.selection.map((id) => circuit.parts.find((part) => part.id === id)!.kind)).toEqual(["xor", "and"]);
    expect(circuit.wires).toHaveLength(6);
  });
});
