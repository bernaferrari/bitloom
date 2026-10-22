// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Part, Project, Wire } from "../model/types";
import { editor, engine, loadProject } from "../state/editor";
import { signalView } from "../state/signalView";
import { SignalFlow2D } from "./SignalFlow2D";
import { buildScene, computeNets } from "./scene";
import { buildBenchProject } from "./bench";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let root: Root;
let host: HTMLDivElement;
let frames: Map<number, FrameRequestCallback>;
let frameId: number;
let resize: () => void;
let observers: Set<object>;

beforeEach(() => {
  localStorage.clear();
  frames = new Map(); frameId = 0; observers = new Set();
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => { frames.set(++frameId, callback); return frameId; });
  vi.stubGlobal("cancelAnimationFrame", (id: number) => frames.delete(id));
  vi.stubGlobal("ResizeObserver", class { constructor(callback: () => void) { resize = callback; } observe() { observers.add(this); } disconnect() { observers.delete(this); } });
  editor.set({ locale: "en", sound: false, slowmo: false });
  signalView.set({ enabled: true, detail: "contextual" });
  host = document.createElement("div");
  host.className = "editor";
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  engine.setSlowmo(false);
  signalView.set({ enabled: false });
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
const part = (id: string, kind: string, x: number, y: number, props: Part["props"] = {}): Part => ({ id, kind, x, y, props, rot: 0, label: id });
const wire = (id: string, from: string, to: string, pin = "i", output = "o"): Wire => ({ id, from: { part: from, pin: output }, to: { part: to, pin } });
function project(parts: Part[], wires: Wire[]): Project {
  return { id: "p_signal", name: "Signal observations", main: "main", circuits: { main: { id: "main", name: "Circuit", parts, wires, notes: [] } }, updatedAt: 1 };
}
function nand(floating = false) {
  return project([part("A", "switch", 4, 12), part("B", "switch", 4, 25), part("G", "nand", 25, 12), part("Y", "led", 50, 12), part("Z", "led", 50, 26)], [wire("AG", "A", "G", "i0"), ...(!floating ? [wire("BG", "B", "G", "i1")] : []), wire("GY", "G", "Y"), wire("GZ", "G", "Z")]);
}
// Most cases exercise deliberate full instrumentation; contextual policy is explicit below.
function mount(p: Project, selection: string[] = [], zoom = 1, detail: "contextual" | "all" = "all") {
  signalView.set({ detail });
  loadProject(p, { fit: false });
  for (const node of engine.nodes) if (node.def.boundary === "input") engine.setInput(node.key, 0);
  engine.reset();
  const scene = buildScene(p.circuits[p.main]!, p);
  const nets = computeNets(scene, engine);
  act(() => root.render(<svg><SignalFlow2D scene={scene} nets={nets} camera={{ x: 0, y: 0, zoom }} width={800} height={500} selection={selection} /></svg>));
  return { scene, nets };
}
function port(key: string) { return host.querySelector<SVGGElement>(`[data-signal-pin="${key}"]`)!; }
function value(key: string) { return port(key)?.getAttribute("data-signal-value"); }
function advance(ms: number) {
  const current = [...frames.values()]; frames.clear();
  act(() => current.forEach((callback) => callback(ms)));
}
function text(key: string) { return port(key)?.querySelector("text")?.textContent; }
function transforms() { return [...host.querySelectorAll("[data-signal-flow] [transform]")].map((element) => element.getAttribute("transform")); }

describe("2D signal explanation", () => {
  it("leaves a small idle circuit quiet and shows a focused gate's ports without junction faces or equations", () => {
    const p = nand();
    mount(p, [], 1.5, "contextual");
    advance(3200);
    expect(host.querySelectorAll("[data-signal-pin], [data-signal-equation], [data-gate-junction], [data-signal-carrier]")).toHaveLength(0);
    expect(frames.size).toBe(0);
    expect(host.querySelector(".cs-signal-focus-hint")?.textContent).toBe("");
    for (const zoom of [1, 1.5]) {
      mount(p, ["G"], zoom, "contextual");
      expect([value("G:i0"), value("G:i1"), value("G:o")]).toEqual(["0", "0", "1"]);
      expect(host.querySelectorAll("[data-signal-equation], [data-gate-junction], [data-signal-carrier]")).toHaveLength(0);
    }
  });
  it("shows bus and higher-input gate values as plain port pills", () => {
    mount(project([part("G", "xor", 25, 12, { inputs: 3, bits: 1 })], []), [], 1.5);
    expect([value("G:i0"), value("G:i1"), value("G:i2"), value("G:o")]).toEqual(["X", "X", "X", "X"]);
    expect(host.querySelectorAll("[data-signal-equation], [data-gate-junction]")).toHaveLength(0);
    mount(project([part("G", "and", 25, 12, { bits: 4 })], []), [], 1.5);
    expect(value("G:i0")).toBe("XXXX");
  });
  it("shows zero and floating unknowns without a fanout suffix or changing the document", () => {
    const p = nand(true);
    mount(p);
    const original = JSON.stringify(editor.get().project);
    expect(value("A:o")).toBe("0");
    expect(value("G:i1")).toBe("X");
    expect(value("G:o")).toBe("1");
    act(() => engine.setInput("A", 1));
    const history = structuredClone(engine.history);
    expect(value("G:o")).toBe("X");
    expect(text("G:o")).toBe("X");
    expect(host.querySelector("[data-signal-equation]")).toBeNull();
    expect(port("G:o").getAttribute("aria-label")).toContain("Copies to 2 inputs");
    expect(host.querySelector("[data-signal-flow]")?.getAttribute("pointer-events")).toBe("none");
    advance(3200);
    expect(JSON.stringify(editor.get().project)).toBe(original);
    expect(engine.history).toEqual(history);
  });
  it("shows the same current value on both branches of a net immediately after an engine change", () => {
    mount(nand());
    act(() => { engine.setInput("A", 1); engine.setInput("B", 1); });
    expect([value("G:o"), value("Y:i"), value("Z:i")]).toEqual(["0", "0", "0"]);
    act(() => engine.setInput("A", 0));
    expect([value("G:o"), value("Y:i"), value("Z:i")]).toEqual(["1", "1", "1"]);
    expect(frames.size).toBe(0);
  });
  it("shows current partial unknown bus bits at both ends of a wire", () => {
    const p = project([part("A", "switch", 4, 12), part("M", "merge", 25, 12, { bits: 4 }), part("Y", "probe", 50, 12, { bits: 4 })], [wire("AM", "A", "M", "b0"), wire("MY", "M", "Y")]);
    mount(p);
    expect([value("M:o"), value("Y:i")]).toEqual(["XXX0", "XXX0"]);
    act(() => engine.setInput("A", 1));
    expect([value("M:o"), value("Y:i")]).toEqual(["XXX1", "XXX1"]);
    act(() => engine.setInput("A", 0));
    expect([value("M:o"), value("Y:i")]).toEqual(["XXX0", "XXX0"]);
  });
  it("moves nothing and schedules no frames after an input change", () => {
    mount(project([part("A", "switch", 4, 12), part("Y", "led", 12, 12), part("Z", "led", 50, 12)], [wire("short", "A", "Y"), wire("long", "A", "Z")]));
    const at = transforms();
    act(() => engine.setInput("A", 1));
    expect([value("Y:i"), value("Z:i")]).toEqual(["1", "1"]);
    expect(frames.size).toBe(0);
    expect(transforms()).toEqual(at);
    expect(host.querySelectorAll("[data-signal-carrier], [data-signal-packet]")).toHaveLength(0);
  });
  it("shows an explicit unconnected pull as known while other undriven inputs remain X", () => {
    mount(project([part("ADD", "add", 25, 12, { bits: 4 })], []));
    expect(value("ADD:ci")).toBe("0");
    expect(value("ADD:a")).toBe("XXXX");
    expect(value("ADD:s")).toBe("XXXX");
  });

  it("shows a register's existing output until the engine observes a rising clock edge", () => {
    const p = project([part("D", "switch", 4, 12), part("CLK", "switch", 4, 25), part("R", "dff", 25, 12), part("Y", "led", 50, 12)], [wire("DR", "D", "R", "d"), wire("CR", "CLK", "R", "clk"), wire("RY", "R", "Y", "i", "q")]);
    mount(p);
    const original = JSON.stringify(editor.get().project);
    act(() => engine.setInput("D", 1));
    expect(value("R:d")).toBe("1");
    expect(value("R:q")).toBe("0");
    advance(2000);
    expect(value("R:q")).toBe("0");
    expect(engine.ticks).toBe(0);
    act(() => engine.setInput("CLK", 1));
    expect(value("R:q")).toBe("1");
    act(() => engine.setInput("D", 0));
    expect(value("R:q")).toBe("1");
    act(() => { engine.setInput("CLK", 0); engine.setInput("CLK", 1); });
    expect(value("R:q")).toBe("0");
    expect(JSON.stringify(editor.get().project)).toBe(original);
  });

  it("follows actual delta steps without advancing paused propagation itself", () => {
    mount(nand());
    act(() => { engine.setSlowmo(true); engine.setInput("A", 1); engine.setInput("B", 1); });
    expect(value("G:o")).toBe("1");
    advance(2000);
    expect(value("A:o")).toBe("0");
    expect(value("G:o")).toBe("1");
    act(() => engine.stepWave());
    expect(value("A:o")).toBe("1");
    expect(value("G:o")).toBe("1");
    act(() => engine.stepWave());
    expect(value("G:o")).toBe("0");
  });

  it("cleans up listeners and frames when the presentation preference is switched off", () => {
    const listeners = new Set<() => void>();
    const subscribe = engine.subscribe.bind(engine);
    vi.spyOn(engine, "subscribe").mockImplementation((callback) => {
      listeners.add(callback);
      const off = subscribe(callback);
      return () => { listeners.delete(callback); return off(); };
    });
    mount(nand());
    expect(listeners.size).toBe(1);
    expect(observers.size).toBe(1);
    act(() => engine.setInput("A", 1));
    act(() => signalView.set({ enabled: false }));
    expect(listeners.size).toBe(0);
    expect(observers.size).toBe(0);
    expect(frames.size).toBe(0);
    expect(host.querySelector("[data-signal-flow]")).toBeNull();
    act(() => engine.setInput("B", 1));
    act(() => signalView.set({ enabled: true }));
    expect(value("G:o")).toBe("0");
    expect(frames.size).toBe(0);
  });
  it("keeps the large overview quiet and limits rendering to a selected neighbourhood", () => {
    const p = buildBenchProject(200);
    mount(p, [], 1, "contextual");
    expect(host.querySelectorAll("[data-signal-pin]")).toHaveLength(0);
    expect(host.querySelector(".cs-signal-focus-hint")?.textContent).toBe("");
    mount(p, ["L0_x0"], 1, "contextual");
    expect(host.querySelectorAll("[data-signal-pin]").length).toBeGreaterThan(0);
    expect(host.querySelectorAll("[data-signal-pin]").length).toBeLessThanOrEqual(128);
    expect(host.querySelector('[data-signal-pin^="L1_"]')).toBeNull();
  });

  it("keeps dense overviews quiet in contextual mode and shows partial-unknown values with All", () => {
    const p = project([part("A", "switch", 4, 12), part("M", "merge", 25, 12, { bits: 4 }), part("Y", "probe", 50, 12, { bits: 4 }),
      ...Array.from({ length: 6 }, (_, index) => part(`spare${index}`, "const", 3 + index * 5, 40))], [wire("AM", "A", "M", "b0"), wire("MY", "M", "Y")]);
    mount(p, [], 1, "contextual");
    expect(host.querySelectorAll("[data-signal-pin]")).toHaveLength(0);
    act(() => engine.setInput("A", 1));
    expect(host.querySelectorAll("[data-signal-pin]")).toHaveLength(0);
    expect(frames.size).toBe(0);
    act(() => signalView.set({ detail: "all" }));
    expect(value("M:o")).toBe("XXX1");
    act(() => engine.setInput("A", 0));
    expect([value("M:o"), value("Y:i")]).toEqual(["XXX0", "XXX0"]);
  });
  it("keeps annotations out of the lesson card when its disclosure grows", () => {
    mount(nand());
    expect(port("G:o")).not.toBeNull();
    const card = document.createElement("aside");
    card.className = "lv-card";
    vi.spyOn(card, "getBoundingClientRect").mockReturnValue({ x: 190, y: 80, left: 190, top: 80, right: 390, bottom: 280, width: 200, height: 200, toJSON() {} });
    host.append(card);
    act(() => resize());
    expect(port("G:o")).toBeNull();
    expect(value("A:o")).toBe("0");
  });

  it("reduces zoomed-out density but keeps a selected component's static ports readable", () => {
    const p = nand();
    mount(p, [], 0.4);
    expect(host.querySelectorAll("[data-signal-pin]")).toHaveLength(0);
    expect(host.textContent).toContain("Zoom in to read signal values.");
    mount(p, ["G"], 0.4, "contextual");
    expect(host.querySelectorAll('[data-signal-pin^="G:"]').length).toBeGreaterThan(0);
    expect(host.querySelector('[data-signal-pin="A:o"]')).toBeNull();
    act(() => { engine.setInput("A", 1); engine.setInput("B", 1); });
    expect(frames.size).toBe(0);
  });

  it("keeps low-zoom guidance visible above the floating editor controls", () => {
    mount(nand(), [], 0.4);
    const toolbar = document.createElement("div");
    toolbar.className = "toolbar";
    vi.spyOn(toolbar, "getBoundingClientRect").mockReturnValue({ x: 0, y: 440, left: 0, top: 440, right: 800, bottom: 500, width: 800, height: 60, toJSON() {} });
    host.append(toolbar);
    act(() => resize());
    const hint = host.querySelector<SVGTextElement>(".cs-signal-focus-hint")!;
    expect(hint.textContent).toBe("Zoom in to read signal values.");
    expect(hint.getAttribute("display")).toBe("inline");
    const position = hint.getAttribute("transform")!.match(/translate\(([^ ]+) ([^)]+)\)/)!;
    expect(Number(position[1]) * 0.4).toBe(18);
    expect(Number(position[2]) * 0.4).toBeLessThan(440);
  });
});
