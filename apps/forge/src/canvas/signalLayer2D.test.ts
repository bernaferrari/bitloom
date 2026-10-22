// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Project, Rot } from "../model/types";
import { Engine } from "../sim/engine";
import { buildScene, computeNets } from "./scene";
import { SignalLayer2D, type SignalConfiguration } from "./signalLayer2D";
import { busWidthBadgeBox, overlaps, screenPoint, type ScreenBox, type SignalCamera } from "./signalLayout";

const copy: SignalConfiguration["copy"] = { fanout: "{n} connections", legend: "Live signals", illustration: "Illustration", clocked: "Clocked", zoomHint: "Zoom in" };
const layers: SignalLayer2D[] = [];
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

  it("shows only static port values at every zoom, never gate faces or equations", () => {
    const { root, layer, config } = fixture(0, 2.5, 1);
    const own = { ...config, selection: ["inverter"] };
    for (const zoom of [1, 1.5, 2.5]) {
      layer.configure({ ...own, camera: { ...config.camera, zoom } });
      expect([...root.querySelectorAll("[data-signal-pin]")].map((element) => element.getAttribute("data-signal-pin"))).toEqual(["inverter:i0", "inverter:o"]);
      expect(root.querySelectorAll("[data-signal-equation], [data-gate-junction], [data-signal-carrier]")).toHaveLength(0);
    }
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
