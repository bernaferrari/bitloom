import { afterEach, describe, expect, it, vi } from "vitest";
import { G, type Circuit, type Project } from "../model/types";
import { Engine } from "../sim/engine";
import { buildScene, computeNets, pickWire, pointAtLength } from "./scene";
import { PacketSystem, packetPos } from "./packets";
import { wirePath2D } from "./wireHops2D";
import { FlowLayer } from "./flowLayer";

afterEach(() => vi.unstubAllGlobals());

function crossingProject(reverse = false): Project {
  const circuit: Circuit = { id: "main", name: "Crossing", notes: [], parts: [
    { id: "a", kind: "switch", x: reverse ? 24 : 0, y: 4, rot: reverse ? 2 : 0, props: {} },
    { id: "y", kind: "led", x: reverse ? 0 : 24, y: 4, rot: reverse ? 2 : 0, props: {} },
    { id: "b", kind: "switch", x: 0, y: 0, rot: 0, props: {} },
    { id: "z", kind: "led", x: 24, y: 10, rot: 0, props: {} },
  ], wires: [
    { id: "over", from: { part: "a", pin: "o" }, to: { part: "y", pin: "i" } },
    { id: "under", from: { part: "b", pin: "o" }, to: { part: "z", pin: "i" }, via: [{ x: 12, y: 1 }, { x: 12, y: 11 }] },
  ] };
  return { id: "crossings", name: "Crossings", main: "main", updatedAt: 0, circuits: { main: circuit } };
}

describe("2D crossings are one visible route", () => {
  it.each([false, true])("moves real packets and picks on the overpass, including reverse direction (%s)", (reverse) => {
    const project = crossingProject(reverse), circuit = project.circuits.main!;
    const engine = new Engine(); engine.compile(project, "main");
    const scene = buildScene(circuit, project), wire = scene.wireById.get("over")!;
    expect(scene.hops).toContainEqual({ x: 12, y: 5, over: "over", under: "under" });
    const top = wire.px.find((point) => Math.abs(point.x - 12 * G) < 1e-6)!;
    expect(top.y).toBeLessThan(5 * G - 4);
    expect(pickWire(scene, { x: top.x / G, y: top.y / G }, .1)?.wire.id).toBe("over");
    expect(wire.d).toContain(`${top.x} ${top.y}`);
    expect(pointAtLength(wire, wire.cum[wire.px.indexOf(top)]!)).toEqual(top);
    const nets = computeNets(scene, engine), packets = new PacketSystem(); packets.setScene(scene);
    packets.sync(nets, engine, 0, { spawn: true }); engine.setInput("a", 1);
    packets.sync(nets, engine, 100, { spawn: true });
    const packet = packets.packets.find((item) => item.wire.wire.id === "over")!;
    // Invert the public packet easing to observe the exact centerline apex.
    const eased = wire.cum[wire.px.indexOf(top)]! / wire.len;
    const progress = eased > .075 / .925 ? eased * .925 + .075 : Math.sqrt(eased * .3 * .925);
    const actual = packetPos(packet, packet.t0 + packet.dur * progress).pos;
    expect(actual.x).toBeCloseTo(top.x); expect(actual.y).toBeCloseTo(top.y);
    expect(engine.value(nets.wire[scene.wireById.get("under")!.idx]!, 1).v).toBe(0);
    expect(circuit.wires[0]!.via).toBeUndefined();
  });

  it("invalidates an unchanged over-wire when another route adds and removes a crossing", () => {
    const project = crossingProject(), circuit = project.circuits.main!;
    const noCrossing = { ...circuit, wires: circuit.wires.filter((wire) => wire.id === "over") };
    const first = buildScene(noCrossing, project), flat = first.wireById.get("over")!;
    const crossed = buildScene(circuit, project, first), over = crossed.wireById.get("over")!;
    expect(over).not.toBe(flat); expect(over.px.some((point) => point.y < 5 * G)).toBe(true);
    const unchanged = buildScene(circuit, project, crossed);
    expect(unchanged.wireById.get("over")).toBe(over);
    const restored = buildScene(noCrossing, project, crossed).wireById.get("over")!;
    expect(restored).not.toBe(over); expect(restored.px.every((point) => point.y === 5 * G)).toBe(true);
  });
});

// Keep tightly packed routes continuous: separate humps would overlap and draw a misleading loop.
describe("2D overpass shapes", () => {
  it.each([false, true])("shares a deck for close crossings without reversing its route (%s)", (reverse) => {
    const input = [{ x: 0, y: 20 }, { x: 100, y: 20 }];
    if (reverse) input.reverse();
    const result = wirePath2D(input, [{ x: 40, y: 20 }, { x: 45, y: 20 }]);
    expect(result.bridges).toHaveLength(1);
    for (const x of [40, 45]) expect(result.points).toContainEqual({ x, y: 15 });
    expect(result.points[0]).toEqual(input[0]); expect(result.points.at(-1)).toEqual(input.at(-1));
    for (let i = 1; i < result.points.length; i++) expect((result.points[i]!.x - result.points[i - 1]!.x) * (reverse ? -1 : 1)).toBeGreaterThanOrEqual(0);
  });

  it("keeps a near-corner crossing on its connected path without moving either endpoint", () => {
    const input = [{ x: 0, y: 20 }, { x: 30, y: 20 }, { x: 30, y: 50 }];
    const result = wirePath2D(input, [{ x: 29.5, y: 20 }]);
    expect(result.bridges).toHaveLength(1); expect(result.points).toContainEqual({ x: 29.5, y: 15 });
    expect(result.points[0]).toEqual(input[0]); expect(result.points.at(-1)).toEqual(input.at(-1));
    expect(result.points.every((point) => Number.isFinite(point.x) && Number.isFinite(point.y))).toBe(true);
  });
});


describe("2D crossing paint", () => {
  it("paints the cached centerline and separator without leaving a flat route through the hop", () => {
    class FakePath {
      paths: string[];
      constructor(path = "") { this.paths = path ? [path] : []; }
      addPath(path: FakePath) { this.paths.push(...path.paths); }
    }
    vi.stubGlobal("Path2D", FakePath);
    vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener() {}, removeEventListener() {} }));
    vi.stubGlobal("cancelAnimationFrame", vi.fn());
    const context = new Proxy<Record<string, unknown>>({}, { get(target, key) {
      if (!(String(key) in target)) target[String(key)] = vi.fn();
      return target[String(key)];
    } });
    const canvas = () => ({ width: 0, height: 0, getContext: () => context }) as unknown as HTMLCanvasElement;
    const project = crossingProject(), engine = new Engine(); engine.compile(project, "main");
    const scene = buildScene(project.circuits.main!, project), wire = scene.wireById.get("over")!;
    const layer = new FlowLayer(canvas(), canvas(), engine);
    try {
      layer.setScene(scene, computeNets(scene, engine)); layer.setView({ x: 0, y: 0, zoom: 2 }, 1000, 1000); layer.flush();
      const stroke = context.stroke as ReturnType<typeof vi.fn>;
      const painted = stroke.mock.calls.flatMap(([path]) => path instanceof FakePath ? path.paths : []);
      expect(painted).toContain(wire.d);
      expect(wire.d).not.toBe("M40 50 L240 50");
      expect(context.lineTo).toHaveBeenCalledWith(120, 45);
      // The separator cuts only the wire underneath, rather than outlining the
      // bridge's shoulders and giving it thick black end caps.
      expect(context.clip).toHaveBeenCalled();
      const cuts = (context.rect as ReturnType<typeof vi.fn>).mock.calls;
      expect(cuts.some(([x, , width]) => x < 120 && x + width > 120 && width <= 3.1)).toBe(true);
      expect(context.arc).not.toHaveBeenCalled();
    } finally { layer.dispose(); }
  });
});
