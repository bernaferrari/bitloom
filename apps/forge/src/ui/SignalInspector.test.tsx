// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LIBRARY } from "../model/library";
import type { Part, Project, Wire } from "../model/types";
import { commit, editor, engine, enterChip, fitSignal, loadProject } from "../state/editor";
import { Inspector } from "./Inspector";
import { signalInspectorFormat } from "./SignalInspector";

let root: Root;
let host: HTMLDivElement;
function part(id: string, kind: string, props: Part["props"] = {}, label = id): Part {
  return { id, kind, label, props, rot: 0, x: 0, y: 0 };
}
function wire(from: string, to: string, pin: string, sourcePin = "o"): Wire {
  return { id: `${from}:${sourcePin}:${to}:${pin}`, from: { part: from, pin: sourcePin }, to: { part: to, pin } };
}
function mount(parts: Part[], wires: Wire[], selected = "g") {
  const project: Project = { id: "signals", name: "Signals", main: "main", updatedAt: 1,
    circuits: { main: { id: "main", name: "Main", notes: [], parts, wires } } };
  loadProject(project, { fit: false });
  for (const component of parts) if (component.kind === "switch" || component.kind === "number") engine.setInput(component.id, 0);
  editor.set({ locale: "en", selection: [selected], running: false, sound: false, camera: { x: 43, y: -18, zoom: 1.2 } });
  act(() => root.render(<Inspector />));
}
function value(pin: string) { return host.querySelector<HTMLOutputElement>(`[data-signal-port-value="${pin}"]`)!; }
function equation() { return host.querySelector("[data-signal-observed-equation]")?.getAttribute("data-signal-observed-equation"); }
function portDetails() {
  const details = host.querySelector<HTMLDetailsElement>(".cs-inspector-port-details")!;
  act(() => { details.open = true; details.dispatchEvent(new Event("toggle")); });
}
function follow(label: string) {
  const trace = host.querySelector<HTMLDetailsElement>(".cs-inspector-trace");
  if (trace && !trace.open) act(() => { trace.open = true; trace.dispatchEvent(new Event("toggle")); });
  const button = host.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`);
  expect(button).not.toBeNull();
  act(() => { button!.focus(); button!.click(); });
}
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  localStorage.clear();
  signalInspectorFormat.set({ format: "auto" });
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

describe("Inspector observes the real circuit", () => {
  it("starts with one live explanation, keeps settings visible and tucks tracing away without circuit edits", () => {
    mount([part("a", "switch", {}, "A"), part("g", "not", {}, "Inverter")], [wire("a", "g", "i0")]);
    const before = editor.get();
    const settings = host.querySelector<HTMLElement>(".cs-component-settings")!;
    const more = host.querySelector<HTMLDetailsElement>(".cs-inspector-more:not([data-inspector-appearance])")!;
    const trace = host.querySelector<HTMLDetailsElement>(".cs-inspector-trace")!;
    expect(settings.tagName).toBe("SECTION");
    expect(more.open).toBe(false);
    expect(more.contains(trace)).toBe(true);
    expect(trace.open).toBe(false);
    expect(host.querySelector('button[aria-label="Inspect A, port Output"]')).toBeNull();
    expect(equation()).toBe("NOT 0 → 1");
    act(() => { more.open = true; trace.open = true; trace.dispatchEvent(new Event("toggle")); });
    expect(host.querySelector('button[aria-label="Inspect A, port Output"]')).not.toBeNull();
    act(() => engine.setInput("a", 1));
    expect(equation()).toBe("NOT 1 → 0");
    expect(editor.get().project).toBe(before.project);
    expect(editor.get().past).toBe(before.past);
    expect(editor.get().future).toBe(before.future);
    expect(editor.get().camera).toBe(before.camera);
  });

  it("observes a parent-driven chip input without offering a misleading local switch", () => {
    const project: Project = { id: "driven-inspector", name: "Driven", main: "main", updatedAt: 1, circuits: {
      main: { id: "main", name: "Main", notes: [], parts: [part("source", "number", { bits: 4 }), part("instance", "chip", { circuit: "child" })], wires: [wire("source", "instance", "boundary")] },
      child: { id: "child", name: "Child", isChip: true, notes: [], parts: [part("boundary", "number", { bits: 4 }, "X"), part("out", "probe", { bits: 4 })], wires: [wire("boundary", "out", "i")] },
    } };
    loadProject(project, { fit: false });
    engine.setInput("source", 10);
    act(() => { enterChip("instance"); editor.set({ locale: "en", selection: ["boundary"] }); root.render(<Inspector />); });
    expect(value("o").textContent).toBe("1010");
    expect(host.querySelector(".bits-editor")).toBeNull();
    expect(host.querySelector('input[aria-label="Dec / 0x hex"]')).toBeNull();
    expect(host.textContent).toContain("Driven by the parent circuit.");
    act(() => engine.setNodeInput("source", 5));
    expect(value("o").textContent).toBe("0101");
  });

  it("shows each live four-bit word once and keeps the per-bit rule clear", () => {
    mount([part("a", "number", { bits: 4 }, "A"), part("b", "number", { bits: 4 }, "B"), part("g", "xor", { bits: 4 }, "Shader")], [wire("a", "g", "i0"), wire("b", "g", "i1")]);
    act(() => { engine.setInput("a", 7); engine.setInput("b", 3); });
    expect(equation()).toBe("0111 XOR 0011 → 0100");
    expect(value("i0").textContent).toBe("0111");
    expect(value("i1").textContent).toBe("0011");
    expect(value("o").textContent).toBe("0100");
    expect(value("o").getAttribute("aria-live")).toBe("off");
    expect(host.querySelector(".cs-inspector-rule")?.textContent).toContain("Applies separately to each bit position.");
    expect(host.querySelectorAll("[data-signal-port-value]")).toHaveLength(3);
    expect(host.querySelector(".cs-inspector-port-details")?.hasAttribute("open")).toBe(false);
    portDetails();
    expect(host.querySelector(".cs-inspector-port-details")?.textContent).toContain("Input · 4 bits");
    expect(host.textContent?.match(/Applies separately to each bit position\./g)).toHaveLength(1);
    expect(host.querySelector(".insp-head h3")?.textContent).toBe("Shader");
    expect(host.querySelector(".insp-head")?.textContent).not.toContain("odd number");
    expect(host.querySelector(".cs-inspector-truth")).toBeNull();
    act(() => engine.setInput("b", 7));
    expect(equation()).toBe("0111 XOR 0111 → 0000");
  });

  it("retains floating X while showing a real controlling-zero AND result", () => {
    mount([part("a", "switch", {}, "A"), part("g", "and")], [wire("a", "g", "i0")]);
    expect(equation()).toBe("0 AND X → 0");
    expect(value("i1").textContent).toBe("X");
    expect(value("o").textContent).toBe("0");
    expect(host.textContent).toContain("No source connected");
    expect(host.textContent).toContain("X means this signal is not fully known.");
    const truth = host.querySelector<HTMLDetailsElement>(".cs-inspector-truth")!;
    expect(truth.open).toBe(false);
    act(() => engine.setInput("a", 1));
    expect(equation()).toBe("1 AND X → X");
    expect(value("o").getAttribute("data-tone")).toBe("unknown");
  });

  it("highlights the real adder truth row with an unconnected default Cin=0", () => {
    mount([part("a", "switch"), part("b", "switch"), part("g", "add", { bits: 1 })], [wire("a", "g", "a"), wire("b", "g", "b")]);
    act(() => { engine.setInput("a", 1); engine.setInput("b", 1); });
    const liveRow = () => [...host.querySelectorAll(".mini-truth tr.live td")].map((cell) => cell.textContent);
    expect(value("ci").textContent).toBe("0");
    expect(value("s").textContent).toBe("0");
    expect(value("co").textContent).toBe("1");
    expect(liveRow()).toEqual(["1", "1", "0", "0", "1"]);
    act(() => engine.setInput("b", 0));
    expect(value("ci").textContent).toBe("0");
    expect(value("s").textContent).toBe("1");
    expect(value("co").textContent).toBe("0");
    expect(liveRow()).toEqual(["1", "0", "0", "1", "0"]);
  });

  it("preserves unknown positions in a bus driven by a partly connected merger", () => {
    mount([part("one", "switch"), part("zero", "switch"), part("m", "merge", { bits: 4 }), part("g", "buf", { bits: 4 })], [wire("one", "m", "b0"), wire("zero", "m", "b2"), wire("one", "m", "b3"), wire("m", "g", "i0")]);
    act(() => engine.setInput("one", 1));
    expect(value("i0").textContent).toBe("10X1");
    expect(value("o").textContent).toBe("10X1");
    expect(equation()).toBe("10X1 → 10X1");
  });

  it("navigates upstream and downstream with focus, a single selection, and no camera or document mutation", () => {
    mount([part("a", "switch", {}, "A"), part("g", "not", {}, "Inverter"), part("y", "led", {}, "Lamp")], [wire("a", "g", "i0"), wire("g", "y", "i")]);
    const before = editor.get();
    const fit = fitSignal.get();
    follow("Inspect A, port Output");
    expect(editor.get().selection).toEqual(["a"]);
    expect(document.activeElement).toBe(host.querySelector(".cs-inspector-signals"));
    follow("Inspect Inverter, port A");
    expect(editor.get().selection).toEqual(["g"]);
    follow("Inspect Lamp, port Input");
    expect(editor.get().selection).toEqual(["y"]);
    expect(document.activeElement).toBe(host.querySelector(".cs-inspector-signals"));
    expect(editor.get().camera).toBe(before.camera);
    expect(editor.get().project).toBe(before.project);
    expect(editor.get().past).toBe(before.past);
    expect(fitSignal.get()).toBe(fit);
  });

  it("shows direct width corrections on both ends without altering the connected circuit", () => {
    mount([part("a", "number", { bits: 4 }, "A"), part("g", "not", { bits: 1 }, "Inverter"), part("y", "probe", { bits: 8 }, "Probe")], [wire("a", "g", "i0"), wire("g", "y", "i")]);
    const before = editor.get().project;
    const hints = [...host.querySelectorAll("[data-signal-width-mismatch]")].map((node) => node.textContent);
    expect(hints).toEqual([
      "The wire brings 4 bits but this pin takes 1 bit. Use a Splitter to pick bits, or set both to the same Bits.",
      "The wire brings 1 bit but this pin takes 8 bits. Use a Splitter to pick bits, or set both to the same Bits.",
    ]);
    act(() => engine.setInput("a", 7));
    expect(equation()).toBe("NOT 1 → 0");
    expect(editor.get().project).toBe(before);
  });

  it("bounds a large port list while retaining an output and lazily revealing the remaining ports", () => {
    mount([part("g", "merge", { bits: 16 })], []);
    expect(host.querySelectorAll("[data-signal-port-value]")).toHaveLength(6);
    expect(value("o").textContent).toBe("XXXX XXXX XXXX XXXX");
    const more = host.querySelector<HTMLDetailsElement>(".cs-inspector-signal-details")!;
    expect(more.textContent).toBe("11 more ports");
    act(() => { more.open = true; more.dispatchEvent(new Event("toggle")); });
    expect(host.querySelectorAll("[data-signal-port-value]")).toHaveLength(17);
  });

  it("keeps corrections on hidden ports direct while grouping their unconnected siblings", () => {
    mount([part("source", "number", { bits: 4 }), part("g", "merge", { bits: 16 })], [wire("source", "g", "b12")]);
    expect(host.querySelector('[data-signal-port-value="b12"]')).toBeNull();
    const correction = host.querySelector("[data-signal-width-mismatch]")!;
    expect(correction.textContent).toContain("The wire brings 4 bits but this pin takes 1 bit.");
    expect(correction.parentElement?.querySelector("strong")?.textContent).toBe("12");
    // One correction for the wrong width, one line listing every pin with nothing plugged in.
    expect(host.querySelectorAll(".cs-inspector-port-issue")).toHaveLength(2);
    expect([...host.querySelectorAll(".cs-inspector-unconnected")].at(-1)?.parentElement?.querySelector("strong")?.textContent?.split(", ")).toContain("15");
  });

  it("uses compact wide words by default and reveals all 32 bits in grouped binary", () => {
    mount([part("a", "number", { bits: 32 }), part("g", "not", { bits: 32 })], [wire("a", "g", "i0")]);
    act(() => engine.setInput("a", 0xff00ff00));
    expect(equation()).toBe("NOT 0xFF00FF00 → 0x00FF00FF");
    expect(value("i0").textContent).toBe("0xFF00FF00");
    const select = host.querySelector<HTMLSelectElement>('select[aria-label="Signal value format"]')!;
    act(() => { select.value = "binary"; select.dispatchEvent(new Event("change", { bubbles: true })); });
    expect(value("i0").textContent).toBe("1111 1111 0000 0000 1111 1111 0000 0000");
    expect(value("o").textContent).toBe("0000 0000 1111 1111 0000 0000 1111 1111");
    expect(equation()).toContain("1111 1111 0000 0000");
  });

  it("retains the presentation choice while following signals without consuming document history", () => {
    mount([part("a", "number", { bits: 8 }, "A"), part("g", "not", { bits: 8 }, "Inverter")], [wire("a", "g", "i0")]);
    act(() => { engine.setInput("a", 0xa5); commit((circuit) => ({ ...circuit, name: "Renamed circuit" })); });
    const before = editor.get();
    const select = host.querySelector<HTMLSelectElement>('select[aria-label="Signal value format"]')!;
    act(() => { select.value = "decimal"; select.dispatchEvent(new Event("change", { bubbles: true })); });
    expect(value("i0").textContent).toBe("165");
    expect(value("o").textContent).toBe("90");
    expect(equation()).toBe("NOT 165 → 90");
    follow("Inspect A, port Output");
    expect(host.querySelector<HTMLSelectElement>('select[aria-label="Signal value format"]')!.value).toBe("decimal");
    expect(value("o").textContent).toBe("165");
    expect(editor.get().project).toBe(before.project);
    expect(editor.get().past).toBe(before.past);
    expect(editor.get().camera).toBe(before.camera);
  });

  it("keeps partial unknowns exact and explains numeric-format fallback", () => {
    mount([part("one", "switch"), part("zero", "switch"), part("m", "merge", { bits: 4 }), part("g", "buf", { bits: 4 })], [wire("one", "m", "b0"), wire("zero", "m", "b2"), wire("one", "m", "b3"), wire("m", "g", "i0")]);
    act(() => engine.setInput("one", 1));
    const select = host.querySelector<HTMLSelectElement>('select[aria-label="Signal value format"]')!;
    act(() => { select.value = "hex"; select.dispatchEvent(new Event("change", { bubbles: true })); });
    expect(value("i0").textContent).toBe("10X1");
    expect(value("o").textContent).toBe("10X1");
    expect(host.textContent).toContain("Unknown bits stay in binary");
    expect(document.getElementById(value("o").getAttribute("aria-describedby")!)?.textContent).toContain("exactly what is missing");
  });

  it("updates width corrections after a real property edit", () => {
    mount([part("a", "number", { bits: 4 }), part("g", "buf", { bits: 4 })], [wire("a", "g", "i0")]);
    expect(host.querySelector("[data-signal-width-mismatch]")).toBeNull();
    act(() => commit((circuit) => ({ ...circuit, parts: circuit.parts.map((component) => component.id === "g" ? { ...component, props: { bits: 1 } } : component) })));
    expect(host.querySelector("[data-signal-width-mismatch]")?.textContent).toContain("The wire brings 4 bits but this pin takes 1 bit.");
    expect(value("i0").textContent).toHaveLength(1);
  });

  it("explains three-input XOR parity separately at every bit position", () => {
    mount([part("a", "number", { bits: 4 }), part("b", "number", { bits: 4 }), part("c", "number", { bits: 4 }), part("g", "xor", { bits: 4, inputs: 3 })], [wire("a", "g", "i0"), wire("b", "g", "i1"), wire("c", "g", "i2")]);
    act(() => { engine.setInput("a", 7); engine.setInput("b", 3); engine.setInput("c", 1); });
    expect(equation()).toBe("0111 XOR 0011 XOR 0001 → 0101");
    expect(host.textContent).toContain("Outputs 1 when an odd number of inputs are 1.");
    portDetails();
    expect(host.textContent).toContain("Applies separately to each bit position.");
  });

  it("ignores a stale neighbor click after another project with reused component IDs loads", () => {
    mount([part("a", "switch", {}, "A"), part("g", "not")], [wire("a", "g", "i0")]);
    host.addEventListener("click", () => editor.set({ project: { ...editor.get().project, id: "another-project" } }), { capture: true, once: true });
    follow("Inspect A, port Output");
    expect(editor.get().selection).toEqual(["g"]);
    expect(editor.get().project.id).toBe("another-project");
  });
});


describe("component library inspection", () => {
  for (const [kind, def] of Object.entries(LIBRARY)) it(`explains every ${kind} pin from its real geometry`, () => {
    mount([part("g", kind, { ...def.defaults })], []);
    const pins = def.geom(def.defaults).pins;
    expect(host.querySelector(".cs-inspector-identity")?.textContent?.trim()).toBeTruthy();
    if (!pins.length) return;
    portDetails();
    const rows = [...host.querySelectorAll(".cs-inspector-port-metadata > li")];
    expect(rows).toHaveLength(pins.length);
    pins.forEach((pin, index) => {
      const content = rows[index]!.textContent!;
      expect(content).toContain(pin.dir === "in" ? "Input" : "Output");
      expect(content).toContain(`${pin.width} bit`);
      if (pin.clock) expect(content).toContain("Clock edge: 0 → 1");
      if (pin.dir === "in" && pin.pull !== undefined) expect(content).toContain("Unconnected →");
    });
  });
});
