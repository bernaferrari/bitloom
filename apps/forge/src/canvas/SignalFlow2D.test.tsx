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
import { PacketFlow } from "../view3d/packets";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let root: Root;
let host: HTMLDivElement;
let frames: Map<number, FrameRequestCallback>;
let frameId: number;
let now: number;
let reduced: boolean;
let hidden: boolean;
let motionListeners: Set<() => void>;
let resize: () => void;

beforeEach(() => {
  localStorage.clear();
  frames = new Map(); frameId = 0; now = 0; reduced = false; hidden = false;
  motionListeners = new Set();
  vi.spyOn(performance, "now").mockImplementation(() => now);
  vi.spyOn(document, "hidden", "get").mockImplementation(() => hidden);
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => { frames.set(++frameId, callback); return frameId; });
  vi.stubGlobal("cancelAnimationFrame", (id: number) => frames.delete(id));
  vi.stubGlobal("matchMedia", () => ({ get matches() { return reduced; }, addEventListener: (_: string, callback: () => void) => motionListeners.add(callback), removeEventListener: (_: string, callback: () => void) => motionListeners.delete(callback) }));
  vi.stubGlobal("ResizeObserver", class { constructor(callback: () => void) { resize = callback; } observe() {} disconnect() {} });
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
  now = ms;
  const current = [...frames.values()]; frames.clear();
  act(() => current.forEach((callback) => callback(now)));
}
function advanceNormally(ms: number) {
  while (now < ms) advance(Math.min(now + 100, ms));
}
function packets(id: string) { return host.querySelectorAll<SVGGElement>(`[data-signal-carrier="${id}"][display="inline"]`); }

describe("2D signal explanation", () => {
  it("leaves a small idle circuit quiet and shows one focused gate readout with a readable fallback", () => {
    const p = nand();
    mount(p, [], 1.5, "contextual");
    advanceNormally(3200);
    expect(host.querySelectorAll("[data-signal-pin], [data-signal-equation], [data-gate-junction], [data-signal-carrier][display=inline]")).toHaveLength(0);
    expect(frames.size).toBe(0);
    expect(host.querySelector(".cs-signal-focus-hint")?.textContent).toBe("");
    mount(p, ["G"], 1.5, "contextual");
    expect(host.querySelectorAll("[data-gate-junction]")).toHaveLength(1);
    expect(host.querySelectorAll('[data-signal-pin^="G:"], [data-signal-equation="G"]')).toHaveLength(0);
    expect(host.querySelector('[data-gate-junction="G"]')?.getAttribute("aria-label")).toContain("0, 0 → 1");
    mount(p, ["G"], 1, "contextual");
    expect(host.querySelectorAll("[data-gate-junction]")).toHaveLength(0);
    expect(value("G:o")).toBe("1");
    expect(host.querySelector('[data-signal-equation="G"]')).not.toBeNull();
  });

  it("keeps a steady observed zero moving around wire bends and into a gate without a simulator event", () => {
    mount(nand(), [], 1.5);
    const before = { project: JSON.stringify(editor.get().project), version: engine.version, history: structuredClone(engine.history) };
    advanceNormally(3200);
    const carriers = host.querySelectorAll<SVGGElement>('[data-signal-carrier][display="inline"]');
    expect(carriers.length).toBeGreaterThan(0);
    expect([...carriers].some((carrier) => carrier.getAttribute("data-signal-value") === "0")).toBe(true);
    expect(host.querySelector('[data-signal-carrier-part="G"][display="inline"]')).not.toBeNull();
    const at = [...carriers].map((carrier) => carrier.getAttribute("transform"));
    advanceNormally(3300);
    expect([...host.querySelectorAll('[data-signal-carrier][display="inline"]')].map((carrier) => carrier.getAttribute("transform"))).not.toEqual(at);
    expect({ project: JSON.stringify(editor.get().project), version: engine.version, history: engine.history }).toEqual(before);
    expect(frames.size).toBe(1);
  });

  it("shows actual zero and X at a visible AND junction, without changing the document or taking over its ports", () => {
    const p = nand(true);
    p.circuits.main!.parts.find((part) => part.id === "G")!.kind = "and";
    mount(p, [], 1.5);
    const original = JSON.stringify(editor.get().project);
    const face = host.querySelector<SVGGElement>('[data-gate-junction="G"]')!;
    expect(face.getAttribute("data-junction-rule")).toBe("both");
    expect(face.getAttribute("data-gate-output")).toBe("0");
    expect(face.querySelector('[data-junction-pin="G:i1"]')?.getAttribute("data-junction-value")).toBe("X");
    expect(face.querySelector('[data-junction-output="true"]')?.textContent).toBe("0");
    expect(face.getAttribute("pointer-events")).toBe("none");
    expect(port("G:o")).toBeNull();
    expect(host.querySelector('[data-signal-equation="G"]')).toBeNull();
    expect(face.getAttribute("aria-label")).toContain("0, X → 0");
    const lane = face.querySelector('[data-junction-pin="G:i1"]');
    act(() => engine.setInput("A", 1));
    expect(face.getAttribute("data-gate-output")).toBe("X");
    expect(face.querySelector('[data-junction-pin="G:i1"]')).toBe(lane);
    expect(JSON.stringify(editor.get().project)).toBe(original);
  });

  it("keeps a reduced-motion junction stationary and observes a pending NAND output before the next engine step", () => {
    reduced = true;
    mount(nand(), [], 1.5);
    const face = host.querySelector<SVGGElement>('[data-gate-junction="G"]')!;
    expect(face.querySelector('[data-junction-inversion]')?.textContent).toBe("¬");
    expect(host.querySelector('[data-signal-equation="G"]')).toBeNull();
    expect(face.getAttribute("aria-label")).toContain("Both · Then invert");
    act(() => { engine.setSlowmo(true); engine.setInput("A", 1); engine.setInput("B", 1); engine.stepWave(); });
    expect(face.querySelector('[data-junction-pin="G:i0"]')?.getAttribute("data-junction-value")).toBe("1");
    expect(face.querySelector('[data-junction-pin="G:i1"]')?.getAttribute("data-junction-value")).toBe("1");
    expect(face.getAttribute("data-gate-output")).toBe("1");
    advance(2000);
    expect(face.getAttribute("data-gate-output")).toBe("1");
    expect(frames.size).toBe(0);
    act(() => engine.stepWave());
    expect(face.getAttribute("data-gate-output")).toBe("0");
    expect(frames.size).toBe(0);
    act(() => signalView.set({ enabled: false }));
    expect(host.querySelector("[data-gate-junction]")).toBeNull();
  });

  it("preserves the existing bus and higher-input XOR presentation and hides junction faces behind actual controls", () => {
    const p = project([part("G", "xor", 25, 12, { inputs: 3, bits: 1 })], []);
    mount(p, [], 1.5);
    expect(host.querySelector("[data-gate-junction]")).toBeNull();
    expect(host.querySelector('[data-signal-equation="G"]')?.textContent).toContain("X XOR X XOR X → X");
    mount(project([part("G", "and", 25, 12, { bits: 4 })], []), [], 1.5);
    expect(host.querySelector("[data-gate-junction]")).toBeNull();
    expect(value("G:i0")).toBe("XXXX");
    mount(nand(), [], 1.5);
    expect(host.querySelector('[data-gate-junction="G"]')).not.toBeNull();
    const card = document.createElement("aside"); card.className = "lv-card";
    vi.spyOn(card, "getBoundingClientRect").mockReturnValue({ x: 350, y: 160, left: 350, top: 160, right: 500, bottom: 260, width: 150, height: 100, toJSON() {} });
    host.append(card);
    act(() => resize());
    expect(host.querySelector('[data-gate-junction="G"]')).toBeNull();
    expect(value("A:o")).toBe("0");
  });

  it("shows zero, floating unknowns, and the observed gate equation without changing the document", () => {
    const p = nand(true);
    mount(p);
    const original = JSON.stringify(editor.get().project);
    expect(value("A:o")).toBe("0");
    expect(value("G:i1")).toBe("X");
    expect(value("G:o")).toBe("1");
    act(() => engine.setInput("A", 1));
    expect(value("G:o")).toBe("X");
    expect(host.querySelector('[data-signal-equation="G"]')?.textContent).toContain("NOT (1 AND X) → X");
    expect(port("G:o").getAttribute("aria-label")).toContain("Copies to 2 inputs");
    expect(host.querySelector("[data-signal-flow]")?.getAttribute("pointer-events")).toBe("none");
    expect(JSON.stringify(editor.get().project)).toBe(original);
  });

  it("updates both branches to the same current value without stale in-flight digits", () => {
    mount(nand());
    act(() => { engine.setInput("A", 1); engine.setInput("B", 1); });
    expect(value("G:o")).toBe("0");
    advanceNormally(300);
    act(() => engine.setInput("A", 0));
    expect(value("G:o")).toBe("1");
    advanceNormally(600);
    expect([...packets("GY")].map((p) => p.getAttribute("data-signal-value"))).toEqual(expect.arrayContaining(["1"]));
    expect([...packets("GZ")].every((p) => p.getAttribute("data-signal-value") === "1")).toBe(true);
    advanceNormally(2400);
    expect(frames.size).toBe(1); // Stable observed traffic continues after captured changes arrive.
    expect(host.querySelectorAll('[data-signal-packet][display="inline"]')).toHaveLength(0);
    expect(host.querySelectorAll('[data-signal-carrier][display="inline"]').length).toBeGreaterThan(0);
  });

  it("shows current partial unknown bits on every moving bus marker", () => {
    const p = project([part("A", "switch", 4, 12), part("M", "merge", 25, 12, { bits: 4 }), part("Y", "probe", 50, 12, { bits: 4 })], [wire("AM", "A", "M", "b0"), wire("MY", "M", "Y")]);
    mount(p);
    expect(value("M:o")).toBe("XXX0");
    act(() => engine.setInput("A", 1));
    advanceNormally(200);
    act(() => engine.setInput("A", 0));
    expect(value("M:o")).toBe("XXX0");
    advanceNormally(600);
    expect([...packets("MY")].map((p) => p.getAttribute("data-signal-value"))).toContain("XXX0");
  });

  it("keeps live flow consistent with ports after a minute-long frame stall", () => {
    mount(nand());
    const original = JSON.stringify(editor.get().project);
    act(() => { engine.setInput("A", 1); engine.setInput("B", 1); });
    // Move beyond the source's value-pill occlusion before introducing the long stall.
    advanceNormally(300);
    advance(60_300);
    expect([...packets("GY")].map((packet) => packet.getAttribute("data-signal-value"))).toContain("0");
    act(() => engine.setInput("A", 0));
    expect(value("G:o")).toBe("1");
    advance(60_400);
    expect([...packets("GY")].map((packet) => packet.getAttribute("data-signal-value"))).toContain("1");
    expect(host.querySelectorAll('[data-signal-packet][display="inline"]')).toHaveLength(0);
    expect(engine.ticks).toBe(0);
    expect(JSON.stringify(editor.get().project)).toBe(original);
  });

  it("starts a fresh short-wire packet at age zero after a stalled active frame", () => {
    const step = vi.spyOn(PacketFlow.prototype, "step");
    mount(project(
      [part("A", "switch", 4, 12), part("Y", "led", 12, 12), part("Z", "led", 50, 12)],
      [wire("short", "A", "Y"), wire("long", "A", "Z")],
    ));
    act(() => engine.setInput("A", 1));
    advance(100);
    advance(200);
    expect(frames.size).toBe(1);
    now = 60_000;
    act(() => engine.setInput("A", 0));
    expect(engine.value(engine.netAt("A", "o", "out"), 1).v).toBe(0);
    advance(now);
    const flow = step.mock.contexts.at(-1) as PacketFlow;
    const short = flow.tracks.findIndex((track) => track.len > 0 && track.len <= 45);
    expect(short).toBeGreaterThanOrEqual(0);
    const fresh = flow.packets.find((packet) => packet.track === short && packet.value === 0);
    expect(fresh, "A late input must not arrive on its short wire before its first frame").toBeDefined();
    expect(fresh!.t0).toBe(step.mock.calls.at(-1)![0]);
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
    expect(host.querySelector('[data-signal-equation="R"]')).toBeNull();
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

  it("keeps static values and cancels motion when reduced motion or document hiding changes", () => {
    mount(nand());
    act(() => engine.setInput("A", 1));
    expect(frames.size).toBe(1);
    reduced = true;
    act(() => motionListeners.forEach((callback) => callback()));
    expect(frames.size).toBe(0);
    act(() => engine.setInput("B", 1));
    expect(value("G:o")).toBe("0");
    expect(frames.size).toBe(0);
    reduced = false;
    act(() => motionListeners.forEach((callback) => callback()));
    act(() => engine.setInput("A", 0));
    expect(frames.size).toBe(1);
    hidden = true;
    act(() => document.dispatchEvent(new Event("visibilitychange")));
    expect(frames.size).toBe(0);
    act(() => engine.setInput("B", 0));
    expect(value("B:o")).toBe("0");
    expect(frames.size).toBe(0);
    hidden = false;
    act(() => document.dispatchEvent(new Event("visibilitychange")));
    expect(frames.size).toBe(1);
  });

  it("cleans up listeners and frames when the presentation preference is switched off", () => {
    mount(nand());
    act(() => engine.setInput("A", 1));
    expect(frames.size).toBe(1);
    act(() => signalView.set({ enabled: false }));
    expect(frames.size).toBe(0);
    expect(motionListeners.size).toBe(0);
    expect(host.querySelector("[data-signal-flow]")).toBeNull();
    act(() => engine.setInput("B", 1));
    expect(frames.size).toBe(0);
    act(() => signalView.set({ enabled: true }));
    expect(value("G:o")).toBe("0");
    expect(frames.size).toBe(1);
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

  it("keeps dense overviews calm and reveals real partial-unknown transport with All", () => {
    const p = project([part("A", "switch", 4, 12), part("M", "merge", 25, 12, { bits: 4 }), part("Y", "probe", 50, 12, { bits: 4 }),
      ...Array.from({ length: 6 }, (_, index) => part(`spare${index}`, "const", 3 + index * 5, 40))], [wire("AM", "A", "M", "b0"), wire("MY", "M", "Y")]);
    mount(p, [], 1, "contextual");
    expect(host.querySelectorAll("[data-signal-pin]")).toHaveLength(0);
    act(() => engine.setInput("A", 1));
    advanceNormally(600);
    expect(packets("MY")).toHaveLength(0);
    expect(frames.size).toBe(0);
    act(() => signalView.set({ detail: "all" }));
    expect(value("M:o")).toBe("XXX1");
    act(() => engine.setInput("A", 0));
    advanceNormally(1200);
    expect([...packets("MY")].map((packet) => packet.getAttribute("data-signal-value"))).toContain("XXX0");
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
    expect(host.querySelector('[data-signal-equation="G"]')).toBeNull();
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

  it("caps and reuses live marker glyphs under repeated fanout transitions", () => {
    const parts = [part("A", "switch", 4, 20)];
    const wires: Wire[] = [];
    for (let i = 0; i < 30; i++) {
      parts.push(part(`Y${i}`, "led", 35 + (i % 5) * 7, 2 + Math.floor(i / 5) * 7));
      wires.push(wire(`branch${i}`, "A", `Y${i}`));
    }
    const p = project(parts, wires);
    mount(p, ["A"]);
    const original = JSON.stringify(editor.get().project);
    act(() => engine.setInput("A", 1));
    advance(300);
    act(() => engine.setInput("A", 0));
    advance(600);
    act(() => engine.setInput("A", 1));
    advance(900);
    const allocated = host.querySelectorAll("[data-signal-carrier]").length;
    expect(allocated).toBeGreaterThan(0);
    expect(allocated).toBeLessThanOrEqual(48);
    expect(frames.size).toBeLessThanOrEqual(1);
    advanceNormally(3000);
    act(() => engine.setInput("A", 0));
    advance(3500);
    expect(host.querySelectorAll("[data-signal-carrier]").length).toBeLessThanOrEqual(48);
    expect(JSON.stringify(editor.get().project)).toBe(original);
  });
});
