import { afterEach, describe, expect, it, vi } from "vitest";
import { G, type Circuit, type Project } from "../model/types";
import { Engine } from "../sim/engine";
import { buildScene, computeNets, nodeKey, pickWire, pointAtLength } from "./scene";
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

describe("2D crossings keep separate signals electrically independent", () => {
  it.each([false, true])("keeps the over-wire straight, still knows the crossing and keeps both wires pickable (%s)", (reverse) => {
    const project = crossingProject(reverse), circuit = project.circuits.main!;
    const engine = new Engine(); engine.compile(project, "main");
    const scene = buildScene(circuit, project), over = scene.wireById.get("over")!;
    // Horizontal over vertical, in 2D and 3D alike; the over-wire itself never bends.
    expect(scene.hops).toContainEqual({ x: 12, y: 5, over: "over", under: "under" });
    expect(over.px.every((point) => point.y === 5 * G)).toBe(true);
    expect(over.bridges).toEqual([]);
    // Only branches get a dot: a plain crossing never looks connected.
    expect(scene.junctions.some((dot) => dot.x === 12 && dot.y === 5)).toBe(false);
    expect(pickWire(scene, { x: 11, y: 5 }, .1)?.wire.id).toBe("over");
    expect(pickWire(scene, { x: 12, y: 5 }, .5)?.wire.id).toBe("over");
    expect(pickWire(scene, { x: 12, y: 5.4 }, .5)?.wire.id).toBe("under");
    expect(pointAtLength(over, over.len / 2).y).toBe(5 * G);
    const nets = computeNets(scene, engine);
    engine.setInput("a", 1);
    expect(engine.value(nets.wire[scene.wireById.get("under")!.idx]!, 1).v).toBe(0);
    expect(circuit.wires[0]!.via).toBeUndefined();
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
  it("lays one recessed track beneath a seamless upper cable", () => {
    class FakePath {
      paths: string[];
      rects: number[][] = [];
      constructor(path = "") { this.paths = path ? [path] : []; }
      addPath(path: FakePath) { this.paths.push(...path.paths); }
      rect(...r: number[]) { this.rects.push(r); }
    }
    vi.stubGlobal("Path2D", FakePath);
    vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener() {}, removeEventListener() {} }));
    vi.stubGlobal("cancelAnimationFrame", vi.fn());
    const ops: string[] = [];
    const context = new Proxy<Record<string, unknown>>({}, {
      get(target, key) {
        if (!(String(key) in target)) target[String(key)] = vi.fn();
        return target[String(key)];
      },
      set(target, key, value) { if (key === "globalCompositeOperation") ops.push(String(value)); target[String(key)] = value; return true; },
    });
    const canvas = () => ({ width: 0, height: 0, getContext: () => context }) as unknown as HTMLCanvasElement;
    const project = crossingProject(), engine = new Engine(); engine.compile(project, "main");
    const scene = buildScene(project.circuits.main!, project), wire = scene.wireById.get("over")!;
    const layer = new FlowLayer(canvas(), canvas(), engine);
    try {
      layer.setScene(scene, computeNets(scene, engine)); layer.setView({ x: 0, y: 0, zoom: 2 }, 1000, 1000); layer.flush();
      const stroke = context.stroke as ReturnType<typeof vi.fn>;
      const painted = stroke.mock.calls.flatMap(([path]) => path instanceof FakePath ? path.paths : []);
      expect(painted.filter((d) => d === wire.d).length).toBeGreaterThanOrEqual(2);
      expect(ops).toContain("destination-out");
      const fill = context.fill as ReturnType<typeof vi.fn>;
      const holes = fill.mock.calls.map(([path]) => path).find((path): path is FakePath => path instanceof FakePath && path.rects.length > 0)!;
      expect(holes.rects).toHaveLength(1);
      const [x, y, w, h] = holes.rects[0]!;
      // Centred on the vertical wire at the crossing, taller than the over-wire by a clear gap each side.
      expect(x! + w! / 2).toBeCloseTo(12 * G);
      expect(y! + h! / 2).toBeCloseTo(5 * G);
      expect(h!).toBeGreaterThan(4.5);
      expect(context.fillRect).toHaveBeenCalledWith(12 * G - 0.5, y!, 1, h!);
      const clip = context.clip as ReturnType<typeof vi.fn>;
      const deck = clip.mock.calls[0]![0] as FakePath;
      expect(deck.rects[0]![0]).toBe(x);
      expect(deck.rects[0]![2]).toBe(w);
      expect(deck.rects[0]![3]).toBeLessThan(h!);

      // The upper wire also runs under a second signal farther along.
      // Its repaint must stay confined to the first crossing.
      const mixed = {
        ...scene,
        hops: [...scene.hops, { over: "under", under: "over", x: 18, y: 8 }],
      };
      clip.mockClear();
      layer.setScene(mixed, computeNets(mixed, engine));
      layer.flush();
      expect(
        clip.mock.calls.map(([path]) => (path as FakePath).rects.map(([x, , w]) => x! + w! / 2)),
      ).toEqual([[12 * G], [18 * G]]);
      clip.mockClear();
      layer.setFocusWires(new Set(["over"]), true);
      layer.flush();
      expect(clip).not.toHaveBeenCalled();
    } finally { layer.dispose(); }
  });
});

describe("2D directional forks", () => {
  it("rounds both paths away from the shared input and lets each curve be picked", () => {
    const circuit: Circuit = { id: "main", name: "Fork", notes: [], parts: [
      { id: "b", kind: "switch", x: 0, y: 6, rot: 0, props: {} },
      { id: "u", kind: "led", x: 20, y: 2, rot: 0, props: {} },
      { id: "d", kind: "led", x: 20, y: 12, rot: 0, props: {} },
    ], wires: [
      { id: "up", from: { part: "b", pin: "o" }, to: { part: "u", pin: "i" } },
      { id: "down", from: { part: "b", pin: "o" }, to: { part: "d", pin: "i" } },
    ] };
    const project: Project = { id: "fork", name: "Fork", main: "main", updatedAt: 0, circuits: { main: circuit } };
    const scene = buildScene(circuit, project);
    expect(scene.junctions).toHaveLength(1);
    const node = scene.junctions[0]!;
    for (const id of ["up", "down"]) {
      const w = scene.wireById.get(id)!;
      expect(scene.forks.has(nodeKey(node.x,node.y))).toBe(true);
      expect(w.square).toEqual([]);
      expect(w.d).toContain(`Q${node.x * G} ${node.y * G}`);
      // The quadratic corner with radius 12 passes three pixels inside each axis.
      const point = {x:node.x-.3, y:node.y+(id==="up"?-.3:.3)};
      expect(pickWire(scene,point,.05)?.wire.id).toBe(id);
    }
  });
});
