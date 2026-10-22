// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Project } from "../../model/types";
import { editor, fitSignal, loadProject, setLabel } from "../../state/editor";
import { listenEditorKeys } from "../editorShortcuts";
import { GameProperties } from "./GameProperties";

const initial = editor.get();
let root: Root;
let host: HTMLDivElement;
let removeShortcuts: () => void;

function project(): Project {
  return {
    id: "properties-lesson",
    name: "NOT lesson",
    main: "main",
    levelId: "not",
    updatedAt: 0,
    circuits: {
      main: {
        id: "main",
        name: "NOT",
        parts: [
          { id: "gate", kind: "nand", x: 8, y: 4, rot: 0, props: {}, label: "My NAND" },
          { id: "other", kind: "nand", x: 14, y: 4, rot: 0, props: {} },
        ],
        wires: [],
        notes: [],
      },
      chip: { id: "chip", name: "Chip", parts: [], wires: [], notes: [] },
    },
  };
}

function trigger() {
  return host.querySelector<HTMLButtonElement>(".cs-game-properties-trigger")!;
}
function open() {
  act(() => trigger().click());
  return host.querySelector<HTMLElement>("[role='dialog']")!;
}

describe("explicit game properties", () => {
  beforeEach(() => {
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
    loadProject(project(), { fit: false });
    editor.set({ locale: "en", sound: false, selection: ["gate"] });
    host = document.createElement("div");
    document.body.appendChild(host);
    root = createRoot(host);
    act(() => root.render(<GameProperties />));
    // Include the actual canvas shortcut listener: panel Escape must not deselect the gate.
    removeShortcuts = listenEditorKeys(() => ({ x: 0, y: 0 }));
  });

  afterEach(() => {
    removeShortcuts();
    act(() => root.unmount());
    host.remove();
    editor.set(initial);
    vi.unstubAllGlobals();
  });

  it("keeps newly selected ports clear until Properties is explicitly requested", () => {
    expect(editor.get().selection).toEqual(["gate"]);
    expect(trigger().textContent).toBe("Properties");
    expect(trigger().getAttribute("aria-expanded")).toBe("false");
    expect(host.querySelector(".right-panel")).toBeNull();
    const panel = open();
    expect(panel.getAttribute("aria-modal")).toBe("false");
    expect(panel.querySelector("h3")?.textContent).toBe("My NAND");
    expect(panel.querySelector(".cs-inspector-identity p")?.textContent).toMatch(/^NAND\b/);
    expect(trigger().getAttribute("aria-controls")).toBe(panel.id);
    expect(trigger().getAttribute("aria-expanded")).toBe("true");
  });

  it("closes with its touch button or Escape without deselecting, and returns focus to its opener", () => {
    for (const method of ["button", "Escape"] as const) {
      const panel = open();
      const close = panel.querySelector<HTMLButtonElement>("[aria-label='Close']")!;
      expect(document.activeElement).toBe(close);
      act(() => {
        if (method === "button") close.click();
        else close.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
      });
      expect(host.querySelector("[role='dialog']")).toBeNull();
      expect(editor.get().selection).toEqual(["gate"]);
      expect(document.activeElement).toBe(trigger());
    }
  });

  it("closes for different selected IDs, circuits and designs, without reopening when a prior context returns", () => {
    open();
    act(() => editor.set({ selection: ["other"] }));
    expect(host.querySelector("[role='dialog']")).toBeNull();
    act(() => editor.set({ selection: ["gate"] }));
    expect(host.querySelector("[role='dialog']")).toBeNull();
    open();
    act(() => editor.set({ active: "chip" }));
    expect(host.querySelector("[role='dialog']")).toBeNull();
    act(() => editor.set({ active: "main" }));
    expect(host.querySelector("[role='dialog']")).toBeNull();
    open();
    act(() => editor.set({ project: { ...editor.get().project, id: "another-design" } }));
    expect(host.querySelector("[role='dialog']")).toBeNull();
    act(() => editor.set({ selection: [] }));
    expect(host.querySelector("button")).toBeNull();
  });

  it("keeps property edits in place and lets a text field cancel before the panel closes", () => {
    const panel = open();
    act(() => setLabel("gate", "Renamed NAND"));
    expect(host.querySelector("[role='dialog']")).toBe(panel);
    const settings = panel.querySelector<HTMLDetailsElement>(".cs-component-settings")!;
    act(() => { settings.open = true; });
    const label = panel.querySelector<HTMLInputElement>("input[aria-label='Label']")!;
    expect(label.value).toBe("Renamed NAND");
    act(() => {
      label.focus();
      label.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    });
    expect(host.querySelector("[role='dialog']")).toBe(panel);
    expect(editor.get().selection).toEqual(["gate"]);
  });

  it("closes on selection changes without stealing focus from the next canvas/control action", () => {
    open();
    const nextControl = document.createElement("button");
    document.body.appendChild(nextControl);
    act(() => {
      nextControl.focus();
      editor.set({ selection: ["other"] });
    });
    expect(host.querySelector("[role='dialog']")).toBeNull();
    expect(document.activeElement).toBe(nextControl);
    expect(editor.get().selection).toEqual(["other"]);
    nextControl.remove();
  });

  it("keeps deliberate upstream/downstream inspection inside the same open dialog with destination focus", () => {
    const connected = project();
    connected.circuits.main!.parts.push(
      { id: "a", kind: "switch", x: 0, y: 4, rot: 0, props: {}, label: "A" },
      { id: "y", kind: "led", x: 24, y: 4, rot: 0, props: {}, label: "Lamp" },
    );
    connected.circuits.main!.wires = [
      { id: "ag", from: { part: "a", pin: "o" }, to: { part: "gate", pin: "i0" } },
      { id: "gy", from: { part: "gate", pin: "o" }, to: { part: "y", pin: "i" } },
    ];
    act(() => { loadProject(connected, { fit: false }); editor.set({ selection: ["gate"] }); });
    const before = editor.get();
    const fit = fitSignal.get();
    const panel = open();
    for (const [name, destination] of [
      ["Inspect A, port Output", "a"],
      ["Inspect My NAND, port A", "gate"],
      ["Inspect Lamp, port Input", "y"],
      ["Inspect My NAND, port Y", "gate"],
    ]) {
      const trace = panel.querySelector<HTMLDetailsElement>(".cs-inspector-trace")!;
      if (!trace.open) act(() => { trace.open = true; trace.dispatchEvent(new Event("toggle")); });
      const link = panel.querySelector<HTMLButtonElement>(`button[aria-label="${name}"]`)!;
      expect(link).not.toBeNull();
      act(() => { link.focus(); link.click(); });
      expect(editor.get().selection).toEqual([destination]);
      expect(host.querySelector("[role='dialog']")).toBe(panel);
      expect(trigger().getAttribute("aria-expanded")).toBe("true");
      expect(document.activeElement).toBe(panel.querySelector(".cs-inspector-signals"));
    }
    expect(editor.get().project).toBe(before.project);
    expect(editor.get().past).toBe(before.past);
    expect(editor.get().future).toBe(before.future);
    expect(editor.get().camera).toBe(before.camera);
    expect(fitSignal.get()).toBe(fit);
    // The permission to remain open belongs to those explicit links, not to later canvas selections.
    act(() => editor.set({ selection: ["other"] }));
    expect(host.querySelector("[role='dialog']")).toBeNull();
  });

  it("leaves IME Escape and a nested modal to their own interaction handlers", () => {
    const panel = open();
    act(() =>
      panel.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Escape", bubbles: true, isComposing: true }),
      ),
    );
    expect(host.querySelector("[role='dialog']")).toBe(panel);
    const modal = document.createElement("dialog");
    modal.setAttribute("open", "");
    modal.setAttribute("aria-modal", "true");
    document.body.appendChild(modal);
    act(() => modal.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })));
    expect(host.querySelector("[role='dialog']")).toBe(panel);
    modal.remove();
  });
});
