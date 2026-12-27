import { describe, expect, it } from "vitest";
import { routeCircuit, distToPolyline, cleanVia, moveSegment, routeVia, routeWire, routeWithVia, viaOf } from "./geometry";
import { planTuning } from "./plan";
import { buildScene } from "../canvas/scene";
import type { Project, Vec } from "./types";

const R = { x: 1, y: 0 };
const L = { x: -1, y: 0 };
const D = { x: 0, y: 1 };
const U = { x: 0, y: -1 };

const orthogonal = (pts: Vec[]) => pts.every((p, i) => i === 0 || p.x === pts[i - 1]!.x || p.y === pts[i - 1]!.y);

describe("automatic routes between close pins", () => {
  it("goes straight across facing pins one unit apart instead of looping back", () => {
    // The arc's full adder: the carry OR's output sits one unit left of the Cout light.
    expect(routeWire({ x: 11, y: 3 }, R, { x: 12, y: 3 }, L)).toEqual([{ x: 11, y: 3 }, { x: 12, y: 3 }]);
  });
  it("jogs once between facing pins that are close but on different rows", () => {
    expect(routeWire({ x: 11, y: 3 }, R, { x: 12, y: 5 }, L)).toEqual([{ x: 11, y: 3 }, { x: 11.5, y: 3 }, { x: 11.5, y: 5 }, { x: 12, y: 5 }]);
  });
});

describe("manual wire routes (waypoints)", () => {
  // An output on the right of one part at (0,0) driving an input on the left of another at (20,8).
  const a = { x: 0, y: 0 };
  const b = { x: 20, y: 8 };

  it("auto route and a route through its own corners are identical", () => {
    const auto = routeWire(a, R, b, L);
    expect(routeVia(a, R, b, L, viaOf(auto))).toEqual(auto);
  });

  it("dragging the vertical middle run sideways moves only that run", () => {
    const auto = routeWire(a, R, b, L); // a → (10,0) → (10,8) → b
    expect(auto).toEqual([a, { x: 10, y: 0 }, { x: 10, y: 8 }, b]);
    const moved = moveSegment(auto, 1, 4, R, L);
    expect(moved).toEqual([a, { x: 14, y: 0 }, { x: 14, y: 8 }, b]);
    expect(routeVia(a, R, b, L, viaOf(moved))).toEqual(moved);
  });

  it("dragging a run that touches a pin adds a stub so the pin end stays put", () => {
    const auto = routeWire(a, R, b, L);
    const moved = moveSegment(auto, 0, -3, R, L);
    expect(moved[0]).toEqual(a);
    expect(moved[1]).toEqual({ x: 1, y: 0 });
    expect(moved[2]).toEqual({ x: 1, y: -3 });
    expect(moved[moved.length - 1]).toEqual(b);
    expect(orthogonal(moved)).toBe(true);
    expect(routeVia(a, R, b, L, viaOf(moved))).toEqual(moved);
  });

  it("a straight wire can be bent: both ends get stubs", () => {
    const s = { x: 0, y: 0 };
    const e = { x: 12, y: 0 };
    const auto = routeWire(s, R, e, L);
    expect(auto).toEqual([s, e]);
    const moved = moveSegment(auto, 0, 5, R, L);
    expect(moved).toEqual([s, { x: 1, y: 0 }, { x: 1, y: 5 }, { x: 11, y: 5 }, { x: 11, y: 0 }, e]);
    expect(routeVia(s, R, e, L, viaOf(moved))).toEqual(moved);
  });

  it("when a part moves, the end corners slide with their pins and the route stays orthogonal", () => {
    const via = [{ x: 14, y: 0 }, { x: 14, y: 8 }];
    const r = routeVia({ x: 0, y: 3 }, R, { x: 22, y: 12 }, L, via)!;
    expect(r).toEqual([{ x: 0, y: 3 }, { x: 14, y: 3 }, { x: 14, y: 12 }, { x: 22, y: 12 }]);
    expect(orthogonal(r)).toBe(true);
  });

  it("waypoints that would make a wire leave its pin backwards are ignored (auto-route instead)", () => {
    const via = [{ x: 14, y: 0 }, { x: 14, y: 8 }];
    // the driver moved right past the waypoint column
    expect(routeVia({ x: 16, y: 0 }, R, b, L, via)).toBeNull();
    expect(routeWithVia({ x: 16, y: 0 }, R, b, L, via)).toEqual(routeWire({ x: 16, y: 0 }, R, b, L));
  });

  it("waypoints from before a rotation (wrong orientation) are ignored", () => {
    const via = [{ x: 14, y: 0 }, { x: 14, y: 8 }];
    expect(routeVia(a, D, b, L, via)).toBeNull();
    expect(routeVia(a, R, b, U, via)).toBeNull();
  });

  it("malformed or missing waypoints are treated as none", () => {
    expect(cleanVia(undefined)).toBeNull();
    expect(cleanVia([])).toBeNull();
    expect(cleanVia([{ x: 1 }])).toBeNull();
    expect(cleanVia("nope")).toBeNull();
    expect(cleanVia([{ x: 1, y: Number.NaN }])).toBeNull();
    expect(routeWithVia(a, R, b, L, [{ x: "a", y: 1 }])).toEqual(routeWire(a, R, b, L));
  });

  it("the scene follows stored waypoints and survives a JSON round-trip (save / share link)", () => {
    const project: Project = {
      id: "p",
      name: "t",
      main: "c",
      updatedAt: 0,
      circuits: {
        c: {
          id: "c",
          name: "Main",
          notes: [],
          parts: [
            { id: "s", kind: "switch", x: 0, y: 0, rot: 0, props: {} },
            { id: "l", kind: "led", x: 20, y: 6, rot: 0, props: {} },
          ],
          wires: [{ id: "w", from: { part: "s", pin: "o" }, to: { part: "l", pin: "i" } }],
        },
      },
    };
    const auto = buildScene(project.circuits.c!, project).wireById.get("w")!.pts;
    const bent = moveSegment(auto, 1, 3, R, L);
    project.circuits.c!.wires[0]!.via = viaOf(bent);
    const back = JSON.parse(JSON.stringify(project)) as Project;
    const scene = buildScene(back.circuits.c!, back);
    expect(scene.wireById.get("w")!.pts).toEqual(bent);
    // an old project without `via` still loads with the auto route
    delete back.circuits.c!.wires[0]!.via;
    expect(buildScene(back.circuits.c!, back).wireById.get("w")!.pts).toEqual(auto);
  });
});

it("keeps the same automatic lane clear of a register caption in the editor and previews", ({ onTestFinished }) => {
  // Compare final geometry even if the OS pauses a search during its 24 ms interactive budget.
  const budget = planTuning.detourBudgetMs;
  onTestFinished(() => { planTuning.detourBudgetMs = budget; });
  planTuning.detourBudgetMs = Infinity;
  const project: Project = {
    id: "p", name: "test", main: "c", updatedAt: 0,
    circuits: { c: {
      id: "c", name: "Main", notes: [],
      parts: [
        { id: "s", kind: "switch", x: 0, y: 7, rot: 0, props: {} },
        { id: "l", kind: "led", x: 40, y: 7, rot: 0, props: {} },
        { id: "r", kind: "reg", label: "Locked", x: 18, y: 10, rot: 0, props: {} },
      ],
      wires: [{ id: "w", from: { part: "s", pin: "o" }, to: { part: "l", pin: "i" } }],
    } },
  };
  const circuit = project.circuits.c!;
  const path = routeCircuit(circuit, project).get("w")!;
  expect(buildScene(circuit, project).wireById.get("w")!.pts).toEqual(path);
  expect(distToPolyline({ x: 21, y: 8.5 }, path)).toBeGreaterThanOrEqual(1.5);
});
