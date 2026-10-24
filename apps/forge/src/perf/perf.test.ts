import { describe, expect, it } from "vitest";
import { adder32, cpu8Flat, cpu8Nested, flatSize, memory64 } from "./designs";
import { budget, machineFactor, medianMs } from "./measure";
import { Engine } from "../sim/engine";
import { circuitTiming } from "../sim/timing";
import { buildScene, pickWire, visibleParts, visibleWires } from "../canvas/scene";
import { buildBenchProject } from "../canvas/bench";
import { planTuning } from "../model/plan";
import type { Circuit, Project } from "../model/types";

/*
 * Regression guards for big designs. Budgets are generous (several times the measured time on a quiet
 * laptop) and scaled by `machineFactor`, so a loaded CI machine does not flake; a real regression
 * (an O(n²) loop, a full re-route on every drag step) is far beyond them.
 */

const moved = (p: Project, c: Circuit, index: number, dx: number, dy = 0) => {
  const next = { ...c, parts: c.parts.map((q, i) => (i === index ? { ...q, x: q.x + dx, y: q.y + dy } : q)) };
  return { circuit: next, project: { ...p, circuits: { ...p.circuits, [next.id]: next } } };
};
const shape = (s: ReturnType<typeof buildScene>) => JSON.stringify({ r: s.wires.map((w) => [w.wire.id, w.pts]), j: s.junctions, h: s.hops });

describe("stress designs", () => {
  it("are the sizes the benchmarks promise", () => {
    const flat = cpu8Flat();
    const main = flat.circuits[flat.main]!;
    expect(main.parts.length).toBeGreaterThanOrEqual(3000);
    expect(main.parts.length).toBeLessThanOrEqual(5000);
    expect(main.wires.length).toBeGreaterThanOrEqual(6000);
    expect(main.wires.length).toBeLessThanOrEqual(10000);
    const nested = cpu8Nested();
    expect(nested.circuits[nested.main]!.parts.length).toBeLessThan(200);
    expect(Object.keys(nested.circuits).length).toBeGreaterThan(10);
    const adder = adder32();
    expect(adder.circuits[adder.main]!.parts.filter((p) => p.kind === "chip")).toHaveLength(32);
    expect(flatSize(memory64()).parts).toBeGreaterThan(8000);
  });

  it("the nested CPU is the same machine as the flat one", () => {
    const run = (p: Project) => {
      const e = new Engine();
      e.compile(p, p.main);
      const c = p.circuits[p.main]!;
      const out = () => c.parts.filter((q) => q.kind === "led").map((q) => `${q.label}=${e.value(e.netAt(q.id, "i", "in"), 1).v}`).join(" ");
      const trace: string[] = [];
      for (const q of c.parts) if (q.kind === "switch" && /^(PD\d+|Prog)$/.test(q.label ?? "")) e.setInput(q.id, (q.label!.length * 7) % 3 === 0 ? 1 : 0);
      for (let i = 0; i < 12; i++) {
        e.tick();
        trace.push(out());
      }
      return { nodes: e.nodes.length, trace };
    };
    const a = run(cpu8Flat());
    const b = run(cpu8Nested());
    expect(b.nodes).toBe(a.nodes);
    expect(b.trace).toEqual(a.trace);
  });

  it("an adder made with Repeat adds", () => {
    const p = adder32();
    const c = p.circuits[p.main]!;
    const e = new Engine();
    e.compile(p, p.main);
    const set = (prefix: string, v: number) => {
      for (let i = 0; i < 32; i++) e.setInput(`${prefix}${i}`, (v >>> i) & 1);
    };
    set("a", 0x89abcdef);
    set("b", 0x12345678);
    let s = 0;
    for (let i = 0; i < 32; i++) s |= e.value(e.netAt(`s${i}`, "i", "in"), 1).v << i;
    expect(s >>> 0).toBe((0x89abcdef + 0x12345678) >>> 0);
    expect(c.wires.length).toBe(129);
  });
});

describe("performance budgets", () => {
  const k = machineFactor();
  const flat = cpu8Flat();
  const flatMain = flat.circuits[flat.main]!;

  it("a clock step of the 3.7k-part CPU stays well under 2 ms", () => {
    const e = new Engine();
    e.compile(flat, flat.main);
    const ms = medianMs(() => e.tick(), 21, 3);
    expect(ms).toBeLessThan(budget(2, k));
  });

  it("timing analysis of the CPU is fast, and free when the circuit did not change", () => {
    const cold = medianMs(() => {
      const c = { ...flatMain };
      circuitTiming(c, { ...flat, circuits: { ...flat.circuits, [c.id]: c } });
    }, 3);
    expect(cold).toBeLessThan(budget(40, k));
    circuitTiming(flatMain, flat);
    expect(medianMs(() => circuitTiming(flatMain, flat), 5)).toBeLessThan(budget(0.5, k));
  });

  it("routes the CPU from scratch, and re-routes one moved part incrementally", () => {
    const coldMs = medianMs(() => buildScene(flatMain, flat), 1, 0);
    expect(coldMs).toBeLessThan(budget(2500, k));
    let scene = buildScene(flatMain, flat);
    let c = flatMain;
    let p = flat;
    const times: number[] = [];
    for (let i = 0; i < 9; i++) {
      ({ circuit: c, project: p } = moved(p, c, 400 + i * 311, i % 2 ? 1 : -1));
      const t0 = performance.now();
      scene = buildScene(c, p, scene);
      times.push(performance.now() - t0);
    }
    times.sort((a, b) => a - b);
    // Target: under 16 ms on a quiet laptop. The budget is several times that.
    expect(times[4]!).toBeLessThan(budget(80, k));
  });

  it("first scene of the 9k-part memory array", () => {
    const m = memory64();
    expect(medianMs(() => buildScene(m.circuits[m.main]!, m), 1, 0)).toBeLessThan(budget(4000, k));
  });

  it("hit tests and culling stay cheap on the CPU", () => {
    const scene = buildScene(flatMain, flat);
    expect(medianMs(() => {
      for (let i = 0; i < 100; i++) pickWire(scene, { x: i * 7, y: i * 5 }, 0.5);
    }, 3)).toBeLessThan(budget(40, k));
    const r = { x0: 0, y0: 0, x1: 400, y1: 300 };
    expect(medianMs(() => {
      visibleParts(scene, r);
      visibleWires(scene, r);
    }, 5)).toBeLessThan(budget(4, k));
  });
});

describe("incremental routing is exact", () => {
  const check = (p0: Project, moves: number, settings: Partial<typeof planTuning>) => {
    const saved = { ...planTuning };
    Object.assign(planTuning, settings);
    try {
      let p = p0;
      let c = p.circuits[p.main]!;
      let scene = buildScene(c, p);
      let seed = 11;
      const rand = (n: number) => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) % n;
      for (let i = 0; i < moves; i++) {
        ({ circuit: c, project: p } = moved(p, c, rand(c.parts.length), rand(7) - 3, rand(7) - 3));
        scene = buildScene(c, p, scene);
        expect(shape(scene)).toBe(shape(buildScene(c, p)));
      }
    } finally {
      Object.assign(planTuning, saved);
    }
  };

  it("with detours searched to completion (small boards)", () => {
    check(buildBenchProject(300), 8, { detourBudgetMs: Infinity, dragDetourBudgetMs: Infinity });
    check(adder32(), 8, { detourBudgetMs: Infinity, dragDetourBudgetMs: Infinity });
  });

  it("on the big CPU, lanes, trunks and crossings", () => {
    check(cpu8Flat(), 4, { detourMaxSearches: 0 });
  });
});
