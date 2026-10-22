// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Project, Rot } from "../model/types";
import { Engine } from "../sim/engine";
import { buildScene, computeNets } from "./scene";
import { SignalLayer2D, type SignalConfiguration } from "./signalLayer2D";
import { busWidthBadgeBox, overlaps, screenPoint, type ScreenBox, type SignalCamera } from "./signalLayout";

const copy: SignalConfiguration["copy"] = {
  values: "Values", observed: "Observed", fanout: "{n} connections", legend: "Live signals", illustration: "Illustration", clocked: "Clocked", zoomHint: "Zoom in",
  junction: { rules: { both: "Both", all: "All", any: "Any", different: "Different", flip: "Flip", pass: "Pass through" }, invert: "Then invert", observed: "Observed port values", guide: "Output is the actual signal value." },
};
const layers: SignalLayer2D[] = [];
beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener() {}, removeEventListener() {} }));
  vi.stubGlobal("cancelAnimationFrame", vi.fn());
});
afterEach(() => { layers.splice(0).forEach((layer) => layer.dispose()); document.body.replaceChildren(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

function fixture(rot: Rot, zoom: number, bits = 32) {
  const project: Project = { id: "buses", name: "Buses", main: "main", updatedAt: 1, circuits: {
    main: { id: "main", name: "Main", notes: [], parts: [
      { id: "source", kind: "number", x: 10, y: 10, rot, props: { bits } },
      { id: "inverter", kind: "not", x: 26, y: 10, rot, props: { bits } },
    ], wires: [{ id: "bus", from: { part: "source", pin: "o" }, to: { part: "inverter", pin: "i0" } }] },
  } };
  const engine = new Engine();
  engine.compile(project, "main");
  engine.setInput("source", 0xff00ff00);
  const scene = buildScene(project.circuits.main!, project);
  const camera: SignalCamera = { x: -200, y: -200, zoom };
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const root = document.createElementNS(svg.namespaceURI, "g") as SVGGElement;
  svg.append(root); document.body.append(svg);
  const layer = new SignalLayer2D(root, engine);
  layers.push(layer);
  const config = { scene, nets: computeNets(scene, engine), camera, width: 4000, height: 4000, selection: ["source"], copy };
  layer.configure(config);
  return { root, scene, camera, engine, layer, config };
}

function box(element: SVGGElement, camera: SignalCamera): ScreenBox {
  const transform = element.getAttribute("transform")!.match(/translate\(([^ ]+) ([^)]+)\)/)!;
  const center = screenPoint(Number(transform[1]), Number(transform[2]), camera);
  const width = Number(element.querySelector("rect")!.getAttribute("width"));
  return { x: center.x - width / 2, y: center.y - 9, w: width, h: 18 };
}

describe("2D bus annotations share visible space", () => {
  it("gives gate and wire selections exact scopes while source selection retains its immediate result", () => {
    const { root, layer, config } = fixture(0, 2.5);
    const pins = () => [...root.querySelectorAll("[data-signal-pin]")].map((element) => element.getAttribute("data-signal-pin"));
    expect(pins()).toEqual(["source:o", "inverter:i0", "inverter:o"]);
    layer.configure({ ...config, selection: ["inverter"] });
    expect(pins()).toEqual(["inverter:i0", "inverter:o"]);
    layer.configure({ ...config, selection: ["bus"] });
    expect(pins()).toEqual(["source:o", "inverter:i0"]);
    expect(root.querySelectorAll("[data-signal-equation], [data-gate-junction]")).toHaveLength(0);
  });

  it("keeps one value channel and suppresses a fallback equation already explained in Inspector", () => {
    const { root, layer, config } = fixture(0, 2.5, 1);
    const own = { ...config, selection: ["inverter"] };
    layer.configure(own);
    expect(root.querySelectorAll("[data-signal-equation], [data-signal-pin]")).toHaveLength(0);
    expect(root.querySelectorAll("[data-gate-junction]")).toHaveLength(1);
    layer.configure({ ...own, explainedParts: ["inverter"] });
    expect(root.querySelectorAll("[data-signal-equation], [data-signal-pin]")).toHaveLength(0);
    expect(root.querySelectorAll("[data-gate-junction]")).toHaveLength(1);
    const distant = { ...own, camera: { ...config.camera, zoom: 1 } };
    layer.configure(distant);
    expect(root.querySelectorAll("[data-gate-junction]")).toHaveLength(0);
    expect(root.querySelectorAll("[data-signal-equation]")).toHaveLength(1);
    expect(root.querySelectorAll("[data-signal-pin]")).toHaveLength(2);
    layer.configure({ ...distant, explainedParts: ["inverter"] });
    expect(root.querySelectorAll("[data-signal-equation]")).toHaveLength(0);
    expect(root.querySelectorAll("[data-signal-pin]")).toHaveLength(2);
    layer.configure(distant);
    expect(root.querySelectorAll("[data-signal-equation]")).toHaveLength(1);
  });

  it.each(([0, 1, 2, 3] as const).flatMap((rot) => [1, 1.63, 2.5, 4].map((zoom) => ({ rot, zoom }))))("keeps exact live values clear of the width mark at rotation $rot and zoom $zoom", ({ rot, zoom }) => {
    const { root, scene, camera, engine } = fixture(rot, zoom);
    const pills = [...root.querySelectorAll<SVGGElement>("[data-signal-pin]")];
    expect(pills).toHaveLength(3);
    const badge = busWidthBadgeBox(scene.wires[0]!, camera)!;
    expect(badge).not.toBeNull();
    for (const pill of pills) expect(overlaps(box(pill, camera), badge)).toBe(false);
    const source = root.querySelector('[data-signal-pin="source:o"]')!;
    expect(source.querySelector("text")!.textContent).toBe("0xFF00FF00");
    expect(source.getAttribute("data-signal-value")).toBe("11111111000000001111111100000000");
    expect(root.querySelector('[data-signal-pin="inverter:o"] text')!.textContent).toBe("0x00FF00FF");
    engine.setInput("source", 0x00ff00ff);
    expect(source.querySelector("text")!.textContent).toBe("0x00FF00FF");
    expect(root.querySelector('[data-signal-pin="inverter:o"] text')!.textContent).toBe("0xFF00FF00");
  });
});

describe("direction markers follow the visible crossing", () => {
  it("keeps a direction marker on the bridge with its live state in metadata", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
    let next: FrameRequestCallback | undefined;
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => { next = callback; return 1; });
    let wall = 1000;
    const time = vi.spyOn(performance, "now").mockImplementation(() => wall);
    const project: Project = { id: "crossing", name: "Crossing", main: "main", updatedAt: 0, circuits: { main: { id: "main", name: "Crossing", notes: [], parts: [
      { id: "a", kind: "switch", x: 0, y: 4, rot: 0, props: {} }, { id: "y", kind: "led", x: 24, y: 4, rot: 0, props: {} },
      { id: "b", kind: "switch", x: 0, y: 0, rot: 0, props: {} }, { id: "z", kind: "led", x: 24, y: 10, rot: 0, props: {} },
    ], wires: [
      { id: "over", from: { part: "a", pin: "o" }, to: { part: "y", pin: "i" } },
      { id: "under", from: { part: "b", pin: "o" }, to: { part: "z", pin: "i" }, via: [{ x: 12, y: 1 }, { x: 12, y: 11 }] },
    ] } } };
    const engine = new Engine(); engine.compile(project, "main");
    const scene = buildScene(project.circuits.main!, project), wire = scene.wireById.get("over")!;
    const apexIndex = wire.px.findIndex((point) => Math.abs(point.x - 120) < 1e-6), apex = wire.px[apexIndex]!;
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"), root = document.createElementNS(svg.namespaceURI, "g") as SVGGElement;
    svg.append(root); document.body.append(svg);
    const layer = new SignalLayer2D(root, engine); layers.push(layer);
    layer.configure({ scene, nets: computeNets(scene, engine), camera: { x: 0, y: -100, zoom: 1 }, width: 1000, height: 1000, selection: ["over"], copy });
    engine.setInput("a", 1);
    const frame = () => { const callback = next!; next = undefined; callback(wall); };
    frame();
    let remaining = wire.cum[apexIndex]! / wire.len * 1800;
    while (remaining > 1e-8) { const delta = Math.min(200, remaining); wall += delta; remaining -= delta; frame(); }
    const packet = [...root.querySelectorAll('[data-signal-carrier="over"][display="inline"]')].find((element) => {
      const at = element.getAttribute("transform")!.match(/translate\(([^ ]+) ([^)]+)\)/)!;
      return Math.hypot(Number(at[1]) - apex.x, Number(at[2]) - apex.y) < 1e-6;
    })!;
    expect(packet.getAttribute("data-signal-value")).toBe("1");
    expect(packet.querySelector("text")?.textContent).toBe("");
    const transform = packet.getAttribute("transform")!.match(/translate\(([^ ]+) ([^)]+)\)/)!;
    expect(Number(transform[1])).toBeCloseTo(apex.x); expect(Number(transform[2])).toBeCloseTo(apex.y);
    expect(apex.y).toBe(45);
    expect(root.querySelector('[data-signal-pin="a:o"]')?.getAttribute("data-signal-value")).toBe("1");
    time.mockRestore();
  });
});
