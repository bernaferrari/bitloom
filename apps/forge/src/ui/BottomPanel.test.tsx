// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Project } from "../model/types";
import { commit, editor, engine, enterChip, loadProject } from "../state/editor";
import { BottomPanel } from "./BottomPanel";

let root: Root, host: HTMLDivElement;
const project = (): Project => ({ id: "table-context", name: "Truth", main: "main", updatedAt: 0, circuits: {
  main: { id: "main", name: "Main", notes: [], parts: [
    { id: "source", kind: "switch", x: 0, y: 0, rot: 0, props: {} },
    { id: "instance", kind: "chip", x: 10, y: 0, rot: 0, props: { circuit: "child" } },
  ], wires: [{ id: "input", from: { part: "source", pin: "o" }, to: { part: "instance", pin: "input" } }] },
  child: { id: "child", name: "Child", isChip: true, notes: [], parts: [
    { id: "input", kind: "switch", x: 0, y: 0, rot: 0, props: {} },
    { id: "output", kind: "led", x: 10, y: 0, rot: 0, props: {} },
  ], wires: [{ id: "through", from: { part: "input", pin: "o" }, to: { part: "output", pin: "i" } }] },
} });

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  host = document.createElement("div"); document.body.append(host); root = createRoot(host);
});
afterEach(() => { act(() => root.unmount()); host.remove(); vi.unstubAllGlobals(); });
function mount() { editor.set({ locale: "en", bottom: "table", running: false }); act(() => root.render(<BottomPanel />)); }

describe("truth table respects the inspected chip instance", () => {
  it("observes known parent inputs without offering local overrides, and never highlights an unknown as zero", () => {
    loadProject(project()); engine.setInput("source", 1); enterChip("instance"); mount();
    const table = host.querySelector("table.truth")!;
    expect(table.getAttribute("data-read-only")).toBe("true");
    expect(host.textContent).toContain("Driven by the parent circuit.");
    const rows = [...table.querySelectorAll<HTMLTableRowElement>("tbody tr")];
    expect(rows.map((row) => row.classList.contains("live"))).toEqual([false, true]);
    expect(rows.every((row) => !row.hasAttribute("title") && !row.hasAttribute("tabindex"))).toBe(true);
    const ticks = engine.ticks, history = editor.get().past;
    act(() => rows[0]!.click());
    expect(engine.getInput("input")).toBe(1); expect(engine.ticks).toBe(ticks); expect(editor.get().past).toBe(history);
    act(() => commit((_c, p) => ({ ...p, circuits: { ...p.circuits, main: { ...p.circuits.main!, wires: [] } } })));
    expect(engine.value(engine.netAt("input", "o", "out"), 1).u).toBe(1);
    expect(host.querySelectorAll("tbody tr.live")).toHaveLength(0);
  });

  it("keeps standalone circuit input application working", () => {
    const p = project(); p.main = "child"; loadProject(p); mount();
    expect(host.querySelector("table.truth")!.hasAttribute("data-read-only")).toBe(false);
    const rows = [...host.querySelectorAll<HTMLTableRowElement>("tbody tr")];
    expect(rows[1]!.title).toBe("Click to apply these inputs");
    act(() => rows[1]!.click());
    expect(engine.getInput("input")).toBe(1);
    expect(rows.map((row) => row.classList.contains("live"))).toEqual([false, true]);
  });
});
