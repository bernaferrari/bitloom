// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { levelById } from "../game/levels";
import { runLevel } from "../game/runner";
import type { Project } from "../model/types";
import { commit, editor, fitSignal, loadProject } from "../state/editor";
import { experimentStore, startExperiment } from "../state/experiments";
import { canvasControls } from "../canvas/canvasOcclusion";
import { ProfessionalPanels, useProfessionalPanels } from "./ProfessionalPanels";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let root: Root;
let host: HTMLDivElement;
const inspectorVisibility = vi.fn();
const originalScrollIntoView = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "scrollIntoView");

function Workbench() {
  const panels = useProfessionalPanels();
  return <div className="editor" data-pro-panels={panels.open ? "open" : "closed"}>
    <button type="button" className="cs-add-tool" aria-label="Parts catalog" aria-expanded={panels.open} aria-controls="workbench-parts" onClick={panels.toggle}>Parts catalog</button>
    <button type="button" onClick={panels.showDetails}>Circuit details</button>
    <ProfessionalPanels open={panels.open} detailsOpen={panels.detailsOpen} id="workbench" onClose={panels.close} onShowParts={panels.show} onInspectorSelectionChange={inspectorVisibility} />
    <main className="stage"><svg /><section className="cs-placement-actions" tabIndex={-1} /></main>
  </div>;
}
function fixture(): Project {
  return { id: "p_professional", name: "Workbench", updatedAt: 123, main: "main", circuits: { main: { id: "main", name: "Main", notes: [{ id: "note", x: 0, y: 8, text: "Observe the result", color: "#ffffff" }], parts: [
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
  Object.defineProperty(HTMLElement.prototype, "scrollIntoView", { configurable: true, value: vi.fn() });
  inspectorVisibility.mockClear();
  experimentStore.set({ session: null });
  loadProject(fixture(), { fit: false });
  editor.set({ locale: "en", running: false, sound: false, selection: [], camera: { x: 42, y: -18, zoom: 1.25 } });
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  experimentStore.set({ session: null });
  document.body.replaceChildren();
  vi.restoreAllMocks();
  if (originalScrollIntoView) Object.defineProperty(HTMLElement.prototype, "scrollIntoView", originalScrollIntoView);
  else Reflect.deleteProperty(HTMLElement.prototype, "scrollIntoView");
});
function mount() { act(() => root.render(<Workbench />)); }
function button(name: string) {
  const node = [...host.querySelectorAll<HTMLButtonElement>("button")].find((item) => item.getAttribute("aria-label") === name || item.textContent?.trim() === name);
  if (!node) throw new Error(`Missing ${name}`);
  return node;
}
function click(name: string) { act(() => button(name).click()); }
function type(input: HTMLInputElement, value: string) {
  act(() => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, value); input.dispatchEvent(new Event("input", { bubbles: true })); });
}
function parts() { return host.querySelector<HTMLElement>("#workbench-parts")!; }
function properties() { return host.querySelector<HTMLElement>("#workbench-properties")!; }
function panel() { return host.querySelector<HTMLElement>(".cs-pro-workspace-panels")!; }
function select(ids: string[]) { act(() => editor.set({ selection: ids })); }

describe("contextual workbench panels", () => {
  it("starts with full canvas and opens only the explicit catalog, including on a blank document", () => {
    act(() => loadProject({ ...fixture(), circuits: { main: { id: "main", name: "Main", notes: [], parts: [], wires: [] } } }, { fit: false }));
    mount();
    expect(panel().hidden).toBe(true);
    expect(parts().hidden).toBe(true);
    expect(properties().hidden).toBe(true);
    click("Parts catalog");
    expect(panel().hidden).toBe(false);
    expect(parts().hidden).toBe(false);
    expect(properties().hidden).toBe(true);
    expect(host.querySelector('.cs-pro-panel-header [role="tablist"]')).toBeNull();
    expect(inspectorVisibility).toHaveBeenLastCalledWith([]);
  });

  it("shows only the Inspector for real selections and ignores notes and stale IDs", () => {
    mount();
    select(["note", "deleted"]);
    expect(panel().hidden).toBe(true);
    select(["n"]);
    expect(panel().hidden).toBe(false);
    expect(parts().hidden).toBe(true);
    expect(properties().hidden).toBe(false);
    expect(properties().getAttribute("data-selected-parts")).toBe("n");
    expect(inspectorVisibility).toHaveBeenLastCalledWith(["n"]);
    select(["input0"]);
    expect(properties().hidden).toBe(false);
    expect(properties().getAttribute("data-selected-parts")).toBeNull();
    expect(inspectorVisibility).toHaveBeenLastCalledWith([]);
    select([]);
    expect(panel().hidden).toBe(true);
  });

  it("offers circuit statistics and reusable-chip actions only through explicit circuit details", () => {
    mount();
    const projectBefore = editor.get().project;
    const details = host.querySelector<HTMLElement>("[data-circuit-details]")!;
    expect(details.hidden).toBe(true);
    click("Circuit details");
    expect(details.hidden).toBe(false);
    expect(parts().hidden).toBe(true);
    expect(properties().hidden).toBe(true);
    expect(details.querySelector(".cs-circuit-stats")).not.toBeNull();
    expect(details.textContent).toContain("Save as chip");
    select(["n"]);
    expect(details.hidden).toBe(true);
    expect(properties().hidden).toBe(false);
    click("Circuit details");
    expect(properties().hidden).toBe(true);
    expect(inspectorVisibility).toHaveBeenLastCalledWith([]);
    click("Close panel");
    expect(panel().hidden).toBe(true);
    expect(editor.get().selection).toEqual(["n"]);
    expect(editor.get().project).toBe(projectBefore);
  });

  it("preserves mounted search and property drafts while switching tasks without changing camera or document", () => {
    select(["n"]);
    mount();
    const documentBefore = editor.get().project;
    const camera = editor.get().camera;
    const requestedFit = fitSignal.get();
    const inspector = properties().querySelector(".right-panel");
    const label = properties().querySelector<HTMLInputElement>('[aria-label="Label"]')!;
    type(label, "Draft name");
    click("Parts catalog");
    expect(parts().hidden).toBe(false);
    expect(properties().hidden).toBe(true);
    const search = parts().querySelector<HTMLInputElement>('[role="searchbox"]')!;
    type(search, "nand");
    click("Inspect");
    expect(parts().hidden).toBe(true);
    expect(properties().hidden).toBe(false);
    expect(properties().querySelector(".right-panel")).toBe(inspector);
    expect(label.value).toBe("Draft name");
    click("Parts");
    expect(parts().querySelector('[role="searchbox"]')).toBe(search);
    expect(search.value).toBe("nand");
    expect(editor.get().project).toBe(documentBefore);
    expect(editor.get().camera).toBe(camera);
    expect(fitSignal.get()).toBe(requestedFit);
  });

  it("dismisses a selection until the user selects again and replaces an open catalog on a new selection", () => {
    select(["n"]);
    mount();
    click("Close panel");
    expect(panel().hidden).toBe(true);
    expect(document.activeElement).toBe(button("Parts catalog"));
    act(() => commit((circuit) => ({ ...circuit, name: "Renamed" })));
    expect(panel().hidden).toBe(true);
    select(["n"]);
    expect(properties().hidden).toBe(false);
    click("Parts catalog");
    expect(parts().hidden).toBe(false);
    select(["a"]);
    expect(parts().hidden).toBe(true);
    expect(properties().hidden).toBe(false);
    expect(button("Parts catalog").getAttribute("aria-expanded")).toBe("false");
  });

  it("supports roving Parts/Inspect tabs and Escape restores focus without clearing the selection", () => {
    select(["n"]);
    mount();
    const tabs = host.querySelector('[role="tablist"]')!;
    act(() => tabs.dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true })));
    expect(parts().hidden).toBe(false);
    expect(properties().hidden).toBe(true);
    expect(document.activeElement?.getAttribute("data-panel-tab")).toBe("parts");
    act(() => tabs.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true })));
    expect(parts().hidden).toBe(true);
    expect(properties().hidden).toBe(false);
    expect(document.activeElement?.getAttribute("data-panel-tab")).toBe("properties");
    act(() => tabs.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true })));
    expect(panel().hidden).toBe(true);
    expect(document.activeElement).toBe(button("Parts catalog"));
    expect(editor.get().selection).toEqual(["n"]);
  });

  it("closes the catalog for a newly held part and cancels placement before closing a deliberately reopened catalog", () => {
    mount();
    click("Parts catalog");
    const before = editor.get().project;
    const card = button("Switch");
    card.focus();
    click("Switch");
    expect(panel().hidden).toBe(true);
    expect(editor.get().placing?.kind).toBe("switch");
    expect(document.activeElement).toBe(host.querySelector(".cs-placement-actions"));
    click("Parts catalog");
    expect(parts().hidden).toBe(false);
    card.focus();
    act(() => card.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true })));
    expect(editor.get().placing).toBeNull();
    expect(parts().hidden).toBe(false);
    expect(document.activeElement).toBe(card);
    act(() => card.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true })));
    expect(panel().hidden).toBe(true);
    expect(document.activeElement).toBe(button("Parts catalog"));
    expect(editor.get().project).toBe(before);
  });

  it("reports only a visible singleton Inspector and includes desktop overlays in canvas occlusion", () => {
    mount();
    const svg = host.querySelector("svg")!;
    expect(canvasControls(svg)).not.toContain(panel());
    select(["n"]);
    expect(canvasControls(svg)).toContain(panel());
    expect(inspectorVisibility).toHaveBeenLastCalledWith(["n"]);
    select(["n", "a"]);
    expect(inspectorVisibility).toHaveBeenLastCalledWith([]);
    select(["n"]);
    click("Parts catalog");
    expect(inspectorVisibility).toHaveBeenLastCalledWith([]);
    click("Inspect");
    expect(inspectorVisibility).toHaveBeenLastCalledWith(["n"]);
    click("Close panel");
    expect(inspectorVisibility).toHaveBeenLastCalledWith([]);
  });

  it("keeps the single live experiment, comparator and recovery available after closing either task panel", () => {
    mount();
    const original = editor.get().project;
    act(() => expect(startExperiment("smaller", { label: "Inverter behavior", check: (p) => runLevel(levelById("not")!, p) }).ok).toBe(true));
    const recovery = host.querySelector<HTMLElement>("[data-experiment-panel]")!;
    expect(recovery).not.toBeNull();
    expect(host.querySelectorAll("[data-experiment-panel]")).toHaveLength(1);
    expect(panel().hidden).toBe(false);
    expect(panel().getAttribute("data-active-panel")).toBe("experiment");
    const comparison = recovery.querySelector<HTMLDetailsElement>("details")!;
    act(() => comparison.querySelector("summary")!.click());
    expect(comparison.open).toBe(true);
    const experimentCamera = editor.get().camera;
    click("Parts catalog");
    click("Close panel");
    expect(host.querySelector("[data-experiment-panel]")).toBe(recovery);
    expect(comparison.open).toBe(true);
    expect(recovery.closest("[hidden]")).toBeNull();
    expect(editor.get().camera).toBe(experimentCamera);
    act(() => commit((circuit) => ({ ...circuit, wires: [] })));
    click("Check this version");
    expect(recovery.querySelector("[data-experiment-check]")?.getAttribute("data-experiment-check")).toBe("failed");
    expect(button("Keep version").disabled).toBe(true);
    click("Return to original");
    expect(editor.get().project).toBe(original);
    expect(experimentStore.get().session).toBeNull();
    expect(panel().hidden).toBe(true);
  });
});
