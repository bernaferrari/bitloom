// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { levelById } from "../game/levels";
import { runLevel } from "../game/runner";
import type { Project } from "../model/types";
import { commit, editor, fitSignal, loadProject } from "../state/editor";
import { experimentStore, startExperiment } from "../state/experiments";
import { ProfessionalPanels, useProfessionalPanels } from "./ProfessionalPanels";
import { TopBar } from "./TopBar";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let root: Root;
let host: HTMLDivElement;
let compact: boolean;
let mediaListeners: Set<() => void>;

function Workbench() {
  const panels = useProfessionalPanels();
  return <div className="editor" data-pro-panels={panels.open ? "open" : "closed"}>
    <TopBar panelsOpen={panels.open} onTogglePanels={panels.toggle} panelsId="workbench" />
    <ProfessionalPanels open={panels.open} id="workbench" />
    <main className="stage" />
  </div>;
}
function fixture(): Project {
  return { id: "p_professional", name: "Workbench", updatedAt: 123, main: "main", circuits: { main: { id: "main", name: "Main", notes: [], parts: [
    { id: "a", kind: "switch", label: "A", props: {}, rot: 0, x: 0, y: 0 },
    { id: "n", kind: "nand", label: "Inverter", props: { inputs: 2, bits: 1 }, rot: 0, x: 10, y: 0 },
    { id: "y", kind: "led", label: "Y", props: {}, rot: 0, x: 20, y: 0 },
  ], wires: [
    { id: "input0", from: { part: "a", pin: "o" }, to: { part: "n", pin: "i0" } },
    { id: "input1", from: { part: "a", pin: "o" }, to: { part: "n", pin: "i1" } },
    { id: "output", from: { part: "n", pin: "o" }, to: { part: "y", pin: "i" } },
  ] } } };
}
beforeEach(() => {
  localStorage.clear();
  compact = true;
  mediaListeners = new Set();
  vi.stubGlobal("matchMedia", (query: string) => ({ get matches() { return query === "(max-width: 960px)" && compact; }, addEventListener: (_: string, callback: () => void) => mediaListeners.add(callback), removeEventListener: (_: string, callback: () => void) => mediaListeners.delete(callback) }));
  experimentStore.set({ session: null });
  loadProject(fixture(), { fit: false });
  editor.set({ locale: "en", running: false, sound: false, selection: ["n"], camera: { x: 42, y: -18, zoom: 1.25 } });
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  experimentStore.set({ session: null });
  expect(mediaListeners.size).toBe(0);
  document.body.replaceChildren();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
function mount() { act(() => root.render(<Workbench />)); }
function button(name: string) {
  const node = [...host.querySelectorAll<HTMLButtonElement>("button")].find((item) => item.getAttribute("aria-label") === name || item.textContent?.trim() === name);
  if (!node) throw new Error(`Missing ${name}`);
  return node;
}
function click(name: string) { act(() => button(name).click()); }
function resize(next: boolean) { compact = next; act(() => mediaListeners.forEach((callback) => callback())); }
function type(input: HTMLInputElement, value: string) {
  act(() => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, value); input.dispatchEvent(new Event("input", { bubbles: true })); });
}

describe("professional panel focus", () => {
  it("starts narrow with hidden side panels, retains their drafts, and never changes the camera on toggles", () => {
    mount();
    const documentBefore = editor.get().project;
    const camera = editor.get().camera;
    const requestedFit = fitSignal.get();
    const parts = host.querySelector<HTMLElement>("#workbench-parts")!;
    const properties = host.querySelector<HTMLElement>("#workbench-properties")!;
    const search = parts.querySelector<HTMLInputElement>('[role="searchbox"]')!;
    const inspector = properties.querySelector(".right-panel");
    expect(parts.hidden).toBe(true);
    expect(properties.hidden).toBe(true);
    const toggle = button("Show panels");
    expect(toggle.tagName).toBe("BUTTON");
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(toggle.getAttribute("aria-controls")).toBe("workbench-parts workbench-properties");
    toggle.focus();
    click("Show panels");
    expect(document.activeElement).toBe(toggle);
    expect(parts.hidden).toBe(false);
    expect(properties.hidden).toBe(false);
    type(search, "nand");
    click("Hide panels");
    expect(parts.hidden).toBe(true);
    click("Show panels");
    expect(parts.querySelector('[role="searchbox"]')).toBe(search);
    expect(search.value).toBe("nand");
    expect(properties.querySelector(".right-panel")).toBe(inspector);
    expect(editor.get().project).toBe(documentBefore);
    expect(editor.get().camera).toBe(camera);
    expect(fitSignal.get()).toBe(requestedFit);
  });

  it("follows responsive defaults until a manual choice, then keeps that choice across media changes", () => {
    compact = false;
    mount();
    expect(button("Hide panels").getAttribute("aria-expanded")).toBe("true");
    resize(true);
    expect(button("Show panels").getAttribute("aria-expanded")).toBe("false");
    click("Show panels");
    resize(false);
    resize(true);
    expect(button("Hide panels").getAttribute("aria-expanded")).toBe("true");
    click("Hide panels");
    resize(false);
    expect(button("Show panels").getAttribute("aria-expanded")).toBe("false");
  });

  it("keeps the single live experiment, comparator and recovery controls accessible while side panels are collapsed", () => {
    mount();
    const original = editor.get().project;
    act(() => expect(startExperiment("smaller", { label: "Inverter behavior", check: (p) => runLevel(levelById("not")!, p) }).ok).toBe(true));
    const panel = host.querySelector<HTMLElement>("[data-experiment-panel]")!;
    expect(panel).not.toBeNull();
    expect(host.querySelectorAll("[data-experiment-panel]")).toHaveLength(1);
    const stack = panel.parentElement!;
    expect(stack.getAttribute("data-pro-experiment")).toBe("floating");
    expect(stack.closest("[hidden]")).toBeNull();
    const comparison = panel.querySelector<HTMLDetailsElement>("details")!;
    act(() => comparison.querySelector("summary")!.click());
    expect(comparison.open).toBe(true);
    const experimentCamera = editor.get().camera;
    click("Show panels");
    click("Hide panels");
    expect(host.querySelector("[data-experiment-panel]")).toBe(panel);
    expect(comparison.open).toBe(true);
    expect(editor.get().camera).toBe(experimentCamera);
    act(() => commit((c) => ({ ...c, wires: [] })));
    click("Check this version");
    expect(panel.querySelector("[data-experiment-check]")?.getAttribute("data-experiment-check")).toBe("failed");
    expect(button("Keep version").disabled).toBe(true);
    click("Return to original");
    expect(editor.get().project).toBe(original);
    expect(experimentStore.get().session).toBeNull();
    expect(button("Show panels").getAttribute("aria-expanded")).toBe("false");
  });
});
