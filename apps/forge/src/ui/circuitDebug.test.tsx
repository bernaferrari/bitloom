// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Circuit, Part, Project } from "../model/types";
import { editor, engine, enterChip, exitChip, loadProject } from "../state/editor";
import { signalWatches } from "../state/signalWatches";
import { Inspector } from "./Inspector";

let root: Root;
let host: HTMLDivElement;
const part = (id: string, kind: string, props: Part["props"] = {}): Part => ({ id, kind, props, x: 0, y: 0, rot: 0, label: id });
const wire = (from: string, pin: string, to: string, input: string) => ({ id: `${from}:${pin}-${to}:${input}`, from: { part: from, pin }, to: { part: to, pin: input } });
let count = 0;
function memoryProject(): Project {
  const child: Circuit = { id: "child", name: "Memory", isChip: true, notes: [], parts: [part("d", "number", { bits: 4 }), part("clk", "switch"), part("a", "const", { bits: 4, value: 0 }), part("we", "const", { bits: 1, value: 1 }), part("ram", "ram", { bits: 4, addr: 4 }), part("q", "probe", { bits: 4 })], wires: [wire("d", "o", "ram", "d"), wire("clk", "o", "ram", "clk"), wire("a", "o", "ram", "a"), wire("we", "o", "ram", "we"), wire("ram", "q", "q", "i")] };
  const main: Circuit = { id: "main", name: "Machine", notes: [], parts: [part("leftData", "const", { bits: 4, value: 9 }), part("rightData", "const", { bits: 4, value: 2 }), part("clock", "clock"), part("left", "chip", { circuit: "child" }), part("right", "chip", { circuit: "child" })], wires: [wire("leftData", "o", "left", "d"), wire("rightData", "o", "right", "d"), wire("clock", "o", "left", "clk"), wire("clock", "o", "right", "clk")] };
  return { id: `debug-${count++}`, name: "Debug", main: "main", updatedAt: 0, circuits: { main, child } };
}
function expand(text: string) {
  const details = [...host.querySelectorAll("details")].find((candidate) => candidate.querySelector("summary")?.textContent === text)!;
  expect(details).toBeTruthy();
  act(() => { details.open = true; details.dispatchEvent(new Event("toggle")); });
}
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  loadProject(memoryProject(), { fit: false });
  editor.set({ locale: "en", running: false, sound: false, selection: [] });
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
});

describe("live machine debugging", () => {
  it("reads the selected RAM occurrence without editing stored words or circuit history", () => {
    engine.tick();
    act(() => { enterChip("left"); editor.set({ selection: ["ram"] }); root.render(<Inspector />); });
    const before = editor.get();
    expand("Live RAM contents");
    expect(host.querySelector<HTMLInputElement>(".cs-debug-memory-table tbody input")?.value).toBe("9");
    expect(host.querySelector('tr[aria-current="true"] th')?.textContent).toContain("0x0");
    act(() => { exitChip(); enterChip("right"); editor.set({ selection: ["ram"] }); });
    expect(host.querySelector<HTMLInputElement>(".cs-debug-memory-table tbody input")?.value).toBe("2");
    const next = [...host.querySelectorAll(".cs-debug-memory-pages button")].find((button) => button.textContent === "Next") as HTMLButtonElement;
    act(() => next.click());
    expect(host.querySelector(".cs-debug-memory-table tbody th")?.textContent).toBe("0x8");
    expect(editor.get().project).toBe(before.project);
    expect(editor.get().past).toBe(before.past);
    expect(engine.nodeByKey.get("left/ram")?.state.mem?.[0]).toBe(9);
    expect(engine.nodeByKey.get("right/ram")?.state.mem?.[0]).toBe(2);
  });

  it("keeps a watched occurrence visible across hierarchy and freezes a captured observation", () => {
    act(() => { enterChip("left"); editor.set({ selection: ["ram"] }); root.render(<Inspector />); });
    expand("Watch a signal");
    const add = [...host.querySelectorAll("button")].find((button) => button.textContent === "Watch")!;
    act(() => add.click());
    expect(signalWatches.watches[0]?.key).toBe("left/ram");
    expect(host.querySelector(".cs-debug-watch-list code")?.textContent).toBe("0000");
    const first = signalWatches.history[0]!.sequence;
    act(() => { engine.tick(); exitChip(); enterChip("right"); editor.set({ selection: ["ram"] }); });
    expect(host.querySelector(".cs-debug-watch-list code")?.textContent).toBe("1001");
    const history = host.querySelector<HTMLSelectElement>(".cs-debug-history-label select")!;
    act(() => { history.value = String(first); history.dispatchEvent(new Event("change", { bubbles: true })); });
    expect(host.querySelector(".cs-debug-heading")?.textContent).toContain("Captured");
    expect(host.querySelector(".cs-debug-watch-list code")?.textContent).toBe("0000");
    const inspect = host.querySelector<HTMLButtonElement>(".cs-debug-watch-name")!;
    act(() => inspect.click());
    expect(editor.get().instanceTrail).toEqual(["left"]);
    expect(editor.get().selection).toEqual(["ram"]);
    expect(engine.nodeByKey.get("left/ram")?.state.mem?.[0]).toBe(9);
  });
});
