import { describe, expect, it } from "vitest";
import { Engine } from "../sim/engine";
import { buildBenchProject, runSceneBench } from "./bench";
import { buildScene, computeNets, isLod, pickWire, pointAtLength, viewRect, visibleParts, visibleWires } from "./scene";
import { PACKET_CAP, PacketSystem, packetDuration, packetEase, packetPos } from "./packets";
import type { Project } from "../model/types";
import { budget, machineFactor } from "../perf/measure";

describe("canvas bench", () => {
  it("precomputes routes and nets for ~2,000 parts quickly", () => {
    const project = buildBenchProject(2000);
    const c = project.circuits[project.main]!;
    expect(c.parts.length).toBeGreaterThanOrEqual(1900);
    expect(c.wires.length).toBeGreaterThanOrEqual(3000);
    const eng = new Engine();
    eng.compile(project, project.main);
    runSceneBench(project, eng); // warm up the JIT
    // Medians of several runs, against budgets scaled to how busy this machine is right now
    // (parallel test workers and agents share the CPU), so the test measures the code, not the load.
    const k = machineFactor();
    const r = runSceneBench(project, eng, 7);
    console.log(`[bench] ${r.parts} parts / ${r.wires} wires: scene ${r.sceneMs.toFixed(1)} ms, nets ${r.netsMs.toFixed(1)} ms, move ${r.moveMs.toFixed(1)} ms (machine ×${k.toFixed(1)})`);
    expect(r.sceneMs + r.netsMs).toBeLessThan(budget(300, k));
    expect(r.moveMs).toBeLessThan(budget(150, k));
  });

  it("refreshes fanout after an in-place reconnection", () => {
    const project = buildBenchProject(60);
    const c = project.circuits[project.main]!;
    const a = buildScene(c, project);
    const w = c.wires.find((w) => w.from.part === "L0_a")!;
    w.from = { part: "L0_x3", pin: "o" };
    const b = buildScene(c, project, a);
    expect(b.fanout.get("L0_x3:o")).toBe(a.fanout.get("L0_x3:o")! + 1);
    expect(b.fanout.get("L0_a:o")).toBe(a.fanout.get("L0_a:o")! - 1);
  });

  it("incremental rebuild reuses untouched parts and routes", () => {
    const project = buildBenchProject(200);
    const c = project.circuits[project.main]!;
    const a = buildScene(c, project);
    const moved = { ...c, parts: c.parts.map((p) => (p.id === "L0_x3" ? { ...p, x: p.x + 2 } : p)) };
    const b = buildScene(moved, { ...project, circuits: { [moved.id]: moved } }, a);
    expect(b.fanout).toBe(a.fanout);
    expect(b.connectedIn).toBe(a.connectedIn);
    expect(b.connectedOut).toBe(a.connectedOut);
    expect(b.partById.get("L0_x5")).toBe(a.partById.get("L0_x5"));
    const touching = b.wires.filter((w) => w.wire.from.part === "L0_x3" || w.wire.to.part === "L0_x3");
    const other = b.wires.find((w) => w.wire.from.part === "L1_x5")!;
    expect(touching.length).toBe(3); // i0 from x2, i1 from a switch, o to x4
    for (const w of touching) expect(a.wireById.get(w.wire.id)).not.toBe(w);
    expect(a.wireById.get(other.wire.id)!.pts).toBe(other.pts);
    // indices stay consistent
    b.wires.forEach((w, i) => expect(w.idx).toBe(i));
    b.pins.forEach((p, i) => expect(p.idx).toBe(i));
  });
});

describe("scene", () => {
  const project: Project = buildBenchProject(60, { chain: 3, lanesPerColumn: 10 });
  const c = project.circuits[project.main]!;
  const scene = buildScene(c, project);

  it("indexes every part, pin and wire without O(n²) lookups", () => {
    expect(scene.parts.length).toBe(c.parts.length);
    expect(scene.wires.length).toBe(c.wires.length);
    expect(scene.pinByKey.get("L0_x0:o")?.spec.dir).toBe("out");
    expect(scene.fanout.get("L0_a:o")).toBeGreaterThan(1);
    expect(scene.connectedIn.has("L0_y:i")).toBe(true);
  });

  it("nets match the engine", () => {
    const eng = new Engine();
    eng.compile(project, project.main);
    const nets = computeNets(scene, eng);
    for (const w of scene.wires) expect(nets.wire[w.idx]).toBe(eng.netAt(w.wire.from.part, w.wire.from.pin, "out"));
    for (const p of scene.pins) expect(nets.pin[p.idx]).toBe(eng.netAt(p.part, p.spec.id, p.spec.dir));
  });

  it("culls to the viewport", () => {
    const r = viewRect({ x: 0, y: 0, zoom: 1 }, 200, 100, 0);
    expect(r).toEqual({ x0: 0, y0: 0, x1: 20, y1: 10 });
    const vp = visibleParts(scene, r);
    const vw = visibleWires(scene, r);
    expect(vp.length).toBeGreaterThan(0);
    expect(vp.length).toBeLessThan(scene.parts.length);
    expect(vw.length).toBeLessThan(scene.wires.length);
    for (const w of vw) expect(w.x0 <= r.x1 && w.y0 <= r.y1).toBe(true);
  });

  it("level of detail kicks in when zoomed out", () => {
    expect(isLod(0.3)).toBe(true);
    expect(isLod(1)).toBe(false);
  });

  it("picks wires geometrically", () => {
    const w = scene.wires.find((x) => x.wire.to.part === "L0_y")!; // unique route (fan-out wires share stubs)
    const a = w.pts[0]!;
    const b = w.pts[1]!;
    const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    expect(pickWire(scene, mid, 0.5)?.wire.id).toBe(w.wire.id);
    expect(pickWire(scene, { x: -500, y: -500 }, 0.5)).toBeNull();
  });

  it("picks the same wire as a full scan on bends and shared runs across scene revisions", () => {
    const board = buildBenchProject(410);
    const c = board.circuits[board.main]!;
    const initial = buildScene(c, board);
    expect(initial.wires.length).toBeGreaterThan(100);
    function compare(current: typeof initial) {
      const scan = { ...current, plan: undefined };
      for (let i = 0; i < current.wires.length; i += 9) {
        const wire = current.wires[i]!;
        for (const p of wire.pts) {
          const point = { x: p.x + .15, y: p.y - .2 };
          expect(pickWire(current, point, .45)).toBe(pickWire(scan, point, .45));
        }
      }
    }
    compare(initial);
    const moved = {...c,parts:c.parts.map((part,i)=> i ? part : {...part,x:part.x+3})};
    const changed = buildScene(moved, {...board,circuits:{...board.circuits,[moved.id]:moved}},initial);
    compare(changed);
    compare(initial);
  });

  it("walks along a route", () => {
    const w = scene.wires[0]!;
    expect(pointAtLength(w, 0)).toEqual(w.px[0]);
    expect(pointAtLength(w, w.len + 10)).toEqual(w.px[w.px.length - 1]);
    const half = pointAtLength(w, w.len / 2);
    expect(Number.isFinite(half.x) && Number.isFinite(half.y)).toBe(true);
  });
});

describe("packets", () => {
  const project = buildBenchProject(40, { chain: 2 });
  const c = project.circuits[project.main]!;
  const scene = buildScene(c, project);
  const setup = () => {
    const eng = new Engine();
    eng.compile(project, project.main);
    const nets = computeNets(scene, eng);
    const ps = new PacketSystem();
    ps.setScene(scene);
    ps.sync(nets, eng, 0, { spawn: true }); // seeds silently
    return { eng, nets, ps };
  };

  it("seeds silently, then launches packets on value changes", () => {
    const { eng, nets, ps } = setup();
    expect(ps.packets.length).toBe(0);
    eng.setInput("L0_a", 1);
    const n = ps.sync(nets, eng, 1000, { spawn: true });
    expect(n).toBeGreaterThan(0);
    expect(ps.packets.every((p) => p.v === eng.v[nets.wire[p.wire.idx]!])).toBe(true);
    // nothing changed → nothing new
    expect(ps.sync(nets, eng, 1100, { spawn: true })).toBe(0);
  });

  it("tracks values without launching under LOD / reduced motion", () => {
    const { eng, nets, ps } = setup();
    eng.setInput("L0_a", 1);
    expect(ps.sync(nets, eng, 1000, { spawn: false })).toBe(0);
    expect(ps.packets.length).toBe(0);
  });

  it("skips off-screen wires", () => {
    const { eng, nets, ps } = setup();
    eng.setInput("L0_a", 1);
    expect(ps.sync(nets, eng, 1000, { spawn: true, view: { x0: -900, y0: -900, x1: -800, y1: -800 } })).toBe(0);
  });

  it("arrives, and is capped", () => {
    const { eng, nets, ps } = setup();
    eng.setInput("L0_a", 1);
    ps.sync(nets, eng, 1000, { spawn: true });
    const n = ps.packets.length;
    const arrivals = ps.step(1000 + 5000);
    expect(arrivals.length).toBe(n);
    expect(ps.packets.length).toBe(0);
    // cap
    const big = buildBenchProject(1200, { chain: 4 });
    const bc = big.circuits[big.main]!;
    const bs = buildScene(bc, big);
    const e2 = new Engine();
    e2.compile(big, big.main);
    const n2 = computeNets(bs, e2);
    const p2 = new PacketSystem();
    p2.setScene(bs);
    p2.sync(n2, e2, 0, { spawn: true });
    for (const p of bc.parts) if (p.kind === "switch") e2.setInput(p.id, 1);
    p2.sync(n2, e2, 1000, { spawn: true });
    expect(p2.packets.length).toBe(PACKET_CAP);
  });

  it("moves calmly along the route", () => {
    expect(packetDuration(100)).toBeGreaterThanOrEqual(280);
    expect(packetDuration(100)).toBeLessThanOrEqual(500);
    expect(packetDuration(100000)).toBe(800);
    expect(packetEase(0)).toBe(0);
    expect(packetEase(1)).toBeCloseTo(1);
    const w = scene.wires[0]!;
    const p = { wire: w, t0: 0, dur: 400, v: 1, u: 0, width: 1 };
    expect(packetPos(p, 0).pos).toEqual(w.px[0]);
    expect(packetPos(p, 400).t).toBe(1);
  });

  it("re-binds packets when the scene is rebuilt and drops them when the circuit changes", () => {
    const { eng, nets, ps } = setup();
    eng.setInput("L0_a", 1);
    ps.sync(nets, eng, 1000, { spawn: true });
    const n = ps.packets.length;
    const rebuilt = buildScene(c, project, scene);
    ps.setScene(rebuilt);
    expect(ps.packets.length).toBe(n);
    const other = buildScene({ ...c, id: "other" }, project);
    ps.setScene(other);
    expect(ps.packets.length).toBe(0);
  });
});
