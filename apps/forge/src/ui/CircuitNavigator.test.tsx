// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Project } from "../model/types";
import { activeCircuit, commit, editor, engine, loadProject } from "../state/editor";
import { CircuitNavigator, CircuitNavigatorButton } from "./CircuitNavigator";

let root: Root;
let host: HTMLDivElement;

function button(label: string) {
  const element = [...host.querySelectorAll<HTMLButtonElement>("button")].find(
    (candidate) => candidate.getAttribute("aria-label") === label || candidate.textContent === label,
  );
  if (!element) throw new Error(`Missing button: ${label}`);
  return element;
}

function choose(id: string) {
  const select = host.querySelector<HTMLSelectElement>("select")!;
  act(() => {
    select.value = id;
    select.dispatchEvent(new Event("change", { bubbles: true }));
  });
}

function click(label: string) {
  act(() => {
    const target = button(label);
    target.focus();
    target.click();
  });
}

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  Object.defineProperty(HTMLDialogElement.prototype, "showModal", {
    configurable: true,
    value(this: HTMLDialogElement) { this.open = true; },
  });
  Object.defineProperty(HTMLDialogElement.prototype, "close", {
    configurable: true,
    value(this: HTMLDialogElement) { this.open = false; },
  });
  localStorage.clear();
  const project: Project = {
    id: "navigator-test", name: "Keyboard wiring", main: "main", updatedAt: 1,
    circuits: { main: { id: "main", name: "Keyboard wiring", notes: [],
      parts: [
        { id: "a", kind: "switch", label: "A", x: 0, y: 0, rot: 0, props: {} },
        { id: "b", kind: "switch", label: "B", x: 0, y: 6, rot: 0, props: {} },
        { id: "g", kind: "nand", label: "Gate", x: 10, y: 0, rot: 0, props: {} },
        { id: "y", kind: "led", label: "Y", x: 20, y: 0, rot: 0, props: {} },
        { id: "n", kind: "number", label: "Byte", x: 0, y: 12, rot: 0, props: { bits: 8 } },
        { id: "p8", kind: "probe", label: "Wide", x: 20, y: 12, rot: 0, props: { bits: 8 } },
        { id: "p4", kind: "probe", label: "Narrow", x: 20, y: 18, rot: 0, props: { bits: 4 } },
      ],
      wires: [{ id: "original", from: { part: "b", pin: "o" }, to: { part: "y", pin: "i" } }],
    } },
  };
  loadProject(project, { fit: false });
  editor.set({ locale: "en", selection: ["a"], sound: false, running: false });
  host = document.createElement("div");
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => root.render(<><CircuitNavigatorButton /><CircuitNavigator /></>));
  button("Circuit map").focus();
  click("Circuit map");
});

afterEach(() => {
  act(() => editor.set({ locale: "en" }));
  click("Back to circuit");
  act(() => root.unmount());
  host.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("circuit navigator native controls", () => {
  it("uses the same port names in visible headings, values, actions, and driver banners", () => {
    expect(host.querySelector(".cs-navigator-ports strong")!.textContent).toBe("Output");
    click("Start wire at A Output");
    expect(host.querySelector(".cs-navigator-source")!.textContent).toContain("A · Output");
    choose("g");
    expect([...host.querySelectorAll(".cs-navigator-ports strong")].map((node) => node.textContent)).toEqual(["A", "B", "Output"]);
    expect(button("Connect to Gate A").disabled).toBe(false);
    for (const row of host.querySelectorAll(".cs-navigator-ports li")) {
      const label = row.querySelector("strong")!.textContent!;
      expect(row.querySelector("output")!.getAttribute("aria-label")).toBe(`Gate ${label} value`);
      expect(row.querySelector("button")!.getAttribute("aria-label")).toContain(`Gate ${label}`);
    }
    choose("y");
    expect(host.querySelector(".cs-navigator-ports strong")!.textContent).toBe("Input");
    expect(host.querySelector(".cs-navigator-ports small")!.textContent).toBe("From B · Output");
  });

  it.each(["en", "pt", "fr", "hi", "zh-TW", "zh-CN"] as const)("matches visible port and action wording in %s", (locale) => {
    act(() => editor.set({ locale }));
    const source = host.querySelector(".cs-navigator-ports li")!;
    const sourceName = source.querySelector("strong")!.textContent!;
    const start = source.querySelector<HTMLButtonElement>("button")!;
    expect(start.getAttribute("aria-label")).toContain(sourceName);
    expect(start.getAttribute("aria-label")).toContain(start.textContent!.trim());
    act(() => start.click());
    choose("g");
    for (const row of host.querySelectorAll(".cs-navigator-ports li")) {
      const name = row.querySelector("strong")!.textContent!;
      expect(row.querySelector("output")!.getAttribute("aria-label")).toContain(`Gate ${name}`);
      for (const action of row.querySelectorAll<HTMLButtonElement>("button")) {
        expect(action.getAttribute("aria-label")).toContain(`Gate ${name}`);
        expect(action.getAttribute("aria-label")).toContain(action.textContent!.trim());
      }
    }
    expect(activeCircuit().wires).toHaveLength(1);
    expect(editor.get().past).toHaveLength(0);
  });

  it("retains the chosen source while browsing components and connects through shared undo history", () => {
    expect(document.activeElement).toBe(host.querySelector("select"));
    expect(button("Undo").disabled).toBe(true);
    expect(button("Redo").disabled).toBe(true);
    click("Start wire at A Output");
    expect(document.activeElement).toBe(host.querySelector("select"));
    choose("b");
    choose("g");
    expect(host.querySelector(".cs-navigator-source")!.textContent).toContain("A · Output");
    click("Connect to Gate A");
    expect(activeCircuit().wires).toContainEqual(expect.objectContaining({
      from: { part: "a", pin: "o" }, to: { part: "g", pin: "i0" },
    }));
    expect(host.querySelector(".cs-navigator-source")).toBeNull();
    expect(host.querySelector("dialog")!.contains(document.activeElement)).toBe(true);
    click("Undo");
    expect(button("Undo").disabled).toBe(true);
    expect(button("Redo").disabled).toBe(false);
    expect(activeCircuit().wires).toHaveLength(1);
    expect(activeCircuit().wires[0]!.id).toBe("original");
    click("Redo");
    expect(activeCircuit().wires).toContainEqual(expect.objectContaining({
      from: { part: "a", pin: "o" }, to: { part: "g", pin: "i0" },
    }));
  });

  it("replaces one input driver and restores it when undone; disconnect is also undoable", () => {
    click("Start wire at A Output");
    choose("y");
    expect(host.querySelector(".cs-navigator-ports")!.textContent).toContain("Replaces B · Output");
    expect(host.querySelector(".cs-navigator-ports")!.textContent).toContain("Undo restores the previous connection");
    expect(activeCircuit().wires[0]!.id).toBe("original");
    click("Replace connection to Y Input");
    expect(activeCircuit().wires).toHaveLength(1);
    expect(activeCircuit().wires[0]!.from).toEqual({ part: "a", pin: "o" });
    click("Undo");
    expect(activeCircuit().wires[0]!.id).toBe("original");
    click("Disconnect Y Input");
    expect(activeCircuit().wires).toHaveLength(0);
    click("Undo");
    expect(activeCircuit().wires[0]!.id).toBe("original");
  });

  it("identifies an existing connection without offering a redundant edit or undo claim", () => {
    choose("b");
    click("Start wire at B Output");
    choose("y");
    expect(button("Already connected to Y Input").disabled).toBe(true);
    expect(button("Already connected to Y Input").textContent).toBe("Connected");
    expect(host.querySelector(".cs-navigator-ports")!.textContent).toContain("These ports are already connected");
    expect(button("Undo").disabled).toBe(true);
    expect(activeCircuit().wires[0]!.id).toBe("original");
  });

  it("reassesses a destination whose width changes at activation without replacing any driver", () => {
    choose("n");
    click("Start wire at Byte Output");
    choose("p8");
    button("Connect to Wide Input").addEventListener("click", () => {
      commit((circuit) => ({ ...circuit, parts: circuit.parts.map((part) => part.id === "p8" ? { ...part, props: { bits: 4 } } : part) }));
    }, { capture: true, once: true });
    click("Connect to Wide Input");
    expect(activeCircuit().wires).toHaveLength(1);
    expect(activeCircuit().wires[0]!.id).toBe("original");
    expect(editor.get().past).toHaveLength(1); // Only the external width edit is undoable.
    expect(host.querySelector('[role="status"]')!.textContent).toContain("This wire carries 8 bits but the pin takes 4 bits");
    expect(button("Connect to Wide Input").disabled).toBe(true);
  });

  it("rechecks a source removed before activation instead of creating a dangling wire", () => {
    click("Start wire at A Output");
    choose("g");
    button("Connect to Gate A").addEventListener("click", () => {
      commit((circuit) => ({ ...circuit, parts: circuit.parts.filter((part) => part.id !== "a") }));
    }, { capture: true, once: true });
    click("Connect to Gate A");
    expect(activeCircuit().parts.some((part) => part.id === "a")).toBe(false);
    expect(activeCircuit().wires).toHaveLength(1);
    expect(activeCircuit().wires[0]!.id).toBe("original");
    expect(host.querySelector(".cs-navigator-source")).toBeNull();
  });

  it("updates the real simulation and observed destination value through native input controls", () => {
    choose("b");
    click("Toggle B · 0");
    expect(engine.getInput("b")).toBe(1);
    choose("y");
    expect(host.querySelector('output[aria-label="Y Input value"]')!.textContent).toBe("1");
    expect(host.querySelector('output[aria-label="Y Input value"]')!.getAttribute("aria-live")).toBe("off");
  });

  it("uses the source bit width for numeric bounds and rejects mismatched destinations", () => {
    choose("n");
    const input = host.querySelector<HTMLInputElement>('input[type="number"]')!;
    expect(input.max).toBe("255");
    const enterValue = (value: string) => act(() => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, value);
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    enterValue("258.7");
    expect(engine.getInput("n")).toBe(255);
    enterValue("-4");
    expect(engine.getInput("n")).toBe(0);
    enterValue("5.9");
    expect(engine.getInput("n")).toBe(5);
    click("Start wire at Byte Output");
    choose("p4");
    expect(button("Connect to Narrow Input").disabled).toBe(true);
    const hint = button("Connect to Narrow Input").getAttribute("aria-describedby");
    const explanation = hint!.split(" ").map((id) => document.getElementById(id)!.textContent).join(" ");
    expect(explanation).toContain("Required input width: 8 bits");
    expect(explanation).toContain("splitter or merger");
    expect(explanation).toContain("This wire carries 8 bits but the pin takes 4 bits");
    choose("p8");
    expect(button("Connect to Wide Input").disabled).toBe(false);
    click("Connect to Wide Input");
    expect(activeCircuit().wires).toContainEqual(expect.objectContaining({
      from: { part: "n", pin: "o" }, to: { part: "p8", pin: "i" },
    }));
  });

  it("keeps the real wiring workflow available after changing the interface language", () => {
    act(() => editor.set({ locale: "pt" }));
    expect(host.querySelector("h2")!.textContent).toBe("Mapa do circuito");
    expect(host.querySelector("label")!.textContent).toBe("Componente");
    click("Começar fio em A Saída");
    expect(document.activeElement).toBe(host.querySelector("select"));
    choose("g");
    click("Conectar a Gate A");
    expect(activeCircuit().wires).toContainEqual(expect.objectContaining({
      from: { part: "a", pin: "o" }, to: { part: "g", pin: "i0" },
    }));
    expect(host.querySelector('[role="status"]')!.textContent).toContain("Você pode desfazer");
    click("Desfazer");
    expect(activeCircuit().wires).toHaveLength(1);
  });

  it("identifies reusable chips by definition name throughout wiring and honors instance labels", () => {
    const project = editor.get().project;
    const definition = { id: "edge", name: "Edge detector", notes: [], parts: [
      { id: "input", kind: "switch", x: 0, y: 0, rot: 0 as const, props: {}, label: "Data" },
      { id: "output", kind: "led", x: 10, y: 0, rot: 0 as const, props: {}, label: "Pulse" },
    ], wires: [{ id: "pass", from: { part: "input", pin: "o" }, to: { part: "output", pin: "i" } }] };
    act(() => loadProject({ ...project, circuits: { ...project.circuits,
      edge: definition,
      counter: { ...definition, id: "counter", name: "Accumulator" },
      main: { ...project.circuits.main!, parts: [...project.circuits.main!.parts,
        { id: "edge-instance", kind: "chip", x: 30, y: 0, rot: 0, props: { circuit: "edge" } },
        { id: "counter-instance", kind: "chip", x: 30, y: 8, rot: 0, props: { circuit: "counter" } },
      ] },
    } }, { fit: false }));
    expect(host.querySelector('option[value="edge-instance"]')!.textContent).toContain("Edge detector · Chip");
    expect(host.querySelector('option[value="counter-instance"]')!.textContent).toContain("Accumulator · Chip");
    choose("edge-instance");
    click("Start wire at Edge detector Pulse");
    choose("y");
    expect(host.querySelector(".cs-navigator-source")!.textContent).toContain("Edge detector · Pulse");
    click("Replace connection to Y Input");
    expect(host.querySelector('[role="status"]')!.textContent).toContain("Connected Edge detector · Pulse to Y");
    expect(host.querySelector(".cs-navigator-ports small")!.textContent).toContain("From Edge detector");
    act(() => commit((circuit) => ({ ...circuit, parts: circuit.parts.map((part) => part.id === "edge-instance" ? { ...part, label: "Keyboard edge" } : part) })));
    expect(host.querySelector('option[value="edge-instance"]')!.textContent).toContain("Keyboard edge · Chip");
    act(() => editor.set({ locale: "fr" }));
    expect(host.querySelector('option[value="counter-instance"]')!.textContent).toContain("Accumulator · Puce");
  });
});
