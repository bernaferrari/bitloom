// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { completeStore, OrderComplete, showCompletion } from "./OrderComplete";
import { commit, editor, loadProject } from "../state/editor";
import { syncHubParts } from "./Hub";
import { orderById } from "../game/hub";
import { experimentStore, returnToOriginal } from "../state/experiments";
import type { Project } from "../model/types";

let root: Root;
let host: HTMLDivElement;
function workingLine() {
  const p: Project = { id: "learning-workshop", workshop: true, name: "Workshop", main: "main", circuits: { main: { id: "main", name: "Workshop", parts: [], wires: [], notes: [] } }, updatedAt: 1 };
  loadProject(p, { fit: false });
  syncHubParts(orderById("invert")!, 1);
  commit((c) => ({ ...c, parts: [...c.parts, { id: "g", kind: "nand", x: 0, y: 0, rot: 0, props: {} }], wires: [
    { id: "a", from: { part: "hub_i0_A", pin: "o" }, to: { part: "g", pin: "i0" } },
    { id: "b", from: { part: "hub_i0_A", pin: "o" }, to: { part: "g", pin: "i1" } },
    { id: "c", from: { part: "g", pin: "o" }, to: { part: "hub_o0_Y", pin: "i" } },
  ] }));
}
function complete() {
  showCompletion({ orderId: "invert", seconds: 20, gatesPerLane: 99, critical: 9, rate: 1, lanes: 1, workingLanes: [0], par: { gates: 1, critical: 1 } });
}
function button(text: string) {
  const b = [...host.querySelectorAll<HTMLButtonElement>("button")].find((el) => el.textContent?.trim() === text);
  if (!b) throw new Error(`Missing action ${text}`);
  return b;
}

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  Object.defineProperty(HTMLDialogElement.prototype, "showModal", { configurable: true, value(this: HTMLDialogElement) { this.open = true; } });
  Object.defineProperty(HTMLDialogElement.prototype, "close", { configurable: true, value(this: HTMLDialogElement) { this.open = false; } });
  localStorage.clear();
  editor.set({ locale: "en" });
  host = document.createElement("div");
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => { workingLine(); root.render(<OrderComplete />); });
});
afterEach(() => {
  act(() => { if (experimentStore.get().session) returnToOriginal(); completeStore.set({ current: null }); root.unmount(); });
  host.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("complete achievements", () => {
  it("celebrates a working line without ratings, demerits, or automatic comparison", () => {
    act(complete);
    expect(host.querySelector("dialog")?.open).toBe(true);
    expect(host.textContent).toContain("Your design works.");
    expect(host.textContent).not.toMatch(/★|Perfect|with help|Engineers would hire/);
    expect(host.querySelectorAll(".btn.primary")).toHaveLength(1);
    expect(button("Continue")).toBeTruthy();
    expect([...host.querySelectorAll("details")].every((el) => !el.open)).toBe(true);
    expect(host.querySelector(".soc-board")).toBeNull();
  });
  it("captures the completed design before the live workshop changes", () => {
    act(complete);
    const snapshot = completeStore.get().current!.project!;
    act(() => commit((c) => ({ ...c, wires: [] })));
    expect(snapshot.circuits[snapshot.main]!.wires).toHaveLength(3);
    expect(editor.get().project.circuits[editor.get().project.main]!.wires).toHaveLength(0);
  });
  it("starts an opt-in copy of the captured working line and resumes the live workshop on return", () => {
    act(complete);
    const snapshot = completeStore.get().current!.project!;
    act(() => commit((c) => ({ ...c, notes: [{ id: "next", x: 0, y: 10, text: "New work after completion" }] })));
    const live = editor.get().project;
    const explore = [...host.querySelectorAll("details")].find((el) => el.textContent?.includes("Try fewer gates"))!;
    act(() => { explore.open = true; });
    act(() => button("Try fewer gates").click());
    expect(completeStore.get().current).toBeNull();
    const copy = editor.get().project;
    expect(copy.id).not.toBe(live.id);
    expect(copy.sandbox).toBe(true);
    expect(copy.workshop).toBeFalsy();
    expect(copy.circuits[copy.main]!.notes).toEqual(snapshot.circuits[snapshot.main]!.notes);
    act(() => returnToOriginal());
    expect(editor.get().project).toEqual(live);
  });
});
