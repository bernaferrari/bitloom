// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Locale } from "../i18n";
import type { Part, Project, Wire } from "../model/types";
import { commit, editor, fitSignal, loadProject } from "../state/editor";
import { Inspector } from "./Inspector";
import { wireCrossingText } from "./wireCrossingCopy";
import { partGeom } from "../model/library";

let root: Root;
let host: HTMLDivElement;
const part = (id: string, kind: string, x: number, y: number): Part => ({ id, kind, x, y, rot: 0, props: {}, label: id });
const wire = (id: string, from: string, to: string): Wire => ({ id, from: { part: from, pin: "o" }, to: { part: to, pin: "i" } });
function crossingProject(): Project {
  return { id: "crossing", name: "Independent signals", main: "main", updatedAt: 1, circuits: {
    main: { id: "main", name: "Main", notes: [], parts: [
      part("A", "switch", 0, 2), part("A lamp", "led", 20, 2), part("A far lamp", "led", 24, 2),
      part("B", "switch", 6, -5), part("B lamp", "led", 12, 8),
    ], wires: [wire("a-near", "A", "A lamp"), wire("a-far", "A", "A far lamp"), wire("b", "B", "B lamp")] },
  } };
}
function mount(project = crossingProject(), selected = "a-near") {
  loadProject(project, { fit: false });
  editor.set({ selection: [selected], locale: "en", running: false, sound: false, camera: { x: 23, y: -14, zoom: 1.25 } });
  act(() => root.render(<Inspector />));
}
function details() { return host.querySelector<HTMLDetailsElement>("[data-wire-crossings] details")!; }
function follow() {
  const disclosure = details();
  act(() => { disclosure.open = true; });
  const button = disclosure.querySelector<HTMLButtonElement>("button")!;
  act(() => { button.focus(); button.click(); });
}
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  localStorage.clear();
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("wire crossing inspection", () => {
  it("explains independence and reports the selected wire's actual over/under role", () => {
    mount();
    expect(host.textContent).toContain("Crossings keep these signals separate.");
    expect(details().open).toBe(false);
    expect(details().querySelector("summary")?.textContent).toBe("Inspect crossings (1)");
    expect(details().querySelector("button")?.textContent).toBe("Passes over B");
    act(() => editor.set({ selection: ["b"] }));
    expect(details().querySelectorAll("button")).toHaveLength(1);
    expect(details().querySelector("button")?.textContent).toBe("Passes under A");
    expect(details().querySelector("button")?.dataset.crossingWire).toBe("a-near");
  });

  it("follows the other wire while preserving the document, camera, fit signal and undo history", () => {
    mount();
    act(() => commit((circuit) => ({ ...circuit, name: "A real undo entry" })));
    const before = editor.get();
    const fit = fitSignal.get();
    expect(before.past.length).toBeGreaterThan(0);
    follow();
    const after = editor.get();
    expect(after.selection).toEqual(["b"]);
    expect(after.project).toBe(before.project);
    expect(after.camera).toBe(before.camera);
    expect(after.past).toBe(before.past);
    expect(after.future).toBe(before.future);
    expect(fitSignal.get()).toBe(fit);
    expect(document.activeElement).toBe(host.querySelector('[data-wire-crossings="b"]'));
    expect(details().open).toBe(false);
  });

  it("does not explain same-source branches as independent crossings", () => {
    const project = crossingProject();
    project.circuits.main!.wires[2]!.from.part = "A";
    mount(project);
    expect(host.querySelector("[data-wire-crossings]")).toBeNull();
  });

  it("explains the crossing on an inspected sibling sharing the vertical trunk", () => {
    const project = crossingProject();
    project.circuits.main!.parts.push(part("B far lamp", "led", 14, 11));
    project.circuits.main!.wires.push(wire("b-far", "B", "B far lamp"));
    mount(project, "b-far");
    expect(host.querySelector("[data-wire-crossings]")).not.toBeNull();
    expect(details().querySelectorAll("button")).toHaveLength(1);
    expect(details().querySelector("button")?.textContent).toBe("Passes under A");
  });

  it("distinguishes independent outputs of the same source component in crossing actions", () => {
    const project = crossingProject();
    const circuit = project.circuits.main!;
    const source = circuit.parts.find((component) => component.id === "B")!;
    source.kind = "counter";
    source.props = { bits: 1 };
    // Keep the output edge at x=10 as the counter's readable footprint evolves.
    source.x = 10 - partGeom(source, project).w;
    circuit.wires[2]!.from.pin = "q";
    circuit.parts.push(part("Maximum lamp", "led", 14, 11));
    circuit.wires.push({ ...wire("b-max", "B", "Maximum lamp"), from: { part: "B", pin: "c" } });
    mount(project);
    const buttons = [...details().querySelectorAll<HTMLButtonElement>("button")];
    expect(details().querySelector("summary")?.textContent).toBe("Inspect crossings (2)");
    expect(buttons.map((button) => button.textContent)).toEqual(["Passes over B.Q", "Passes over B.max"]);
    expect(buttons.map((button) => button.dataset.crossingWire)).toEqual(["b", "b-max"]);
    act(() => buttons[1]!.click());
    expect(editor.get().selection).toEqual(["b-max"]);
  });

  it("omits missing endpoints and removes stale crossing details after a wire disappears", () => {
    const project = crossingProject();
    project.circuits.main!.wires[2]!.from.pin = "missing";
    mount(project);
    expect(host.querySelector("[data-wire-crossings]")).toBeNull();
    act(() => { loadProject(crossingProject(), { fit: false }); editor.set({ selection: ["a-near"] }); });
    expect(host.querySelector("[data-wire-crossings]")).not.toBeNull();
    act(() => commit((circuit) => ({ ...circuit, wires: circuit.wires.filter((candidate) => candidate.id !== "b") })));
    expect(host.querySelector("[data-wire-crossings]")).toBeNull();
  });

  it("rejects stale clicks after a document with reused wire IDs replaces the displayed document", () => {
    mount();
    host.addEventListener("click", () => editor.set({ project: { ...editor.get().project, id: "another-project" } }), { capture: true, once: true });
    follow();
    expect(editor.get().selection).toEqual(["a-near"]);
    expect(editor.get().project.id).toBe("another-project");
  });

  it("rejects a click whose target wire was removed before the click handler ran", () => {
    mount();
    host.addEventListener("click", () => {
      const project = editor.get().project;
      editor.set({ project: { ...project, circuits: { ...project.circuits, main: { ...project.circuits.main!, wires: project.circuits.main!.wires.filter((candidate) => candidate.id !== "b") } } } });
    }, { capture: true, once: true });
    follow();
    expect(editor.get().selection).toEqual(["a-near"]);
  });

  it.each(["en", "pt", "fr", "hi", "zh-TW", "zh-CN"] as const)("localizes the explanation and crossing actions in %s", (locale: Locale) => {
    mount();
    act(() => editor.set({ locale }));
    expect(host.textContent).toContain(wireCrossingText(locale, "separate"));
    expect(details().querySelector("summary")?.textContent).toBe(wireCrossingText(locale, "inspect", { n: 1 }));
    expect(details().querySelector("button")?.textContent).toBe(wireCrossingText(locale, "over", { name: "B" }));
    expect(host.textContent).not.toMatch(/\{(?:n|name)\}/);
    if (locale !== "en") expect(host.textContent).not.toContain("Crossings keep these signals separate.");
  });
});
