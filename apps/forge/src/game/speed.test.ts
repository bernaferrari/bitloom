import { describe, expect, it } from "vitest";
import { LEVELS, levelById } from "./levels";
import { REFERENCES, placeReference } from "./solutions";
import { buildLevelProject, runLevel, SCREEN_ID } from "./runner";
import { scoreOf, starsFor } from "./score";
import { FINALE_IMAGE, finalePixel, fold, inCircle, inTriangle } from "./gpuLevels";
import { CACHE_HITS, CACHE_TRACE } from "./fastLevels";
import { NODES } from "./research";
import { CHECKS, newWatch } from "./milestones";
import { Engine } from "../sim/engine";
import type { Part, Project } from "../model/types";

/** A level project with the reference of `refId` (default: the level's own) placed in it. */
function withRef(levelId: string, refId = levelId): Project {
  const level = levelById(levelId)!;
  const p = buildLevelProject(level);
  const main = p.circuits[p.main]!;
  const ref = placeReference({ ...level, id: refId }, main, p, "full", "r_");
  main.parts.push(...ref.parts);
  main.wires.push(...ref.wires);
  return p;
}

let n = 0;
function kit(levelId: string) {
  const level = levelById(levelId)!;
  const p = buildLevelProject(level);
  const c = p.circuits[p.main]!;
  const add = (kind: string, props: Part["props"] = {}) => {
    const id = `k${n++}`;
    c.parts.push({ id, kind, x: 0, y: n * 6, rot: 0, props });
    return id;
  };
  const w = (a: string, b: string) => {
    const [ap, apin] = a.split(".");
    const [bp, bpin] = b.split(".");
    c.wires.push({ id: `w${n++}`, from: { part: ap!, pin: apin! }, to: { part: bp!, pin: bpin! } });
  };
  return { level, p, add, w, run: () => runLevel(level, p) };
}

describe("scoring by speed", () => {
  it("levels default to gates; the speed levels score delay, the finale gates × delay", () => {
    expect(levelById("adder4")!.score).toBeUndefined();
    for (const id of ["carry4", "cla4", "pipe", "pipe2"]) expect(levelById(id)!.score, id).toBe("delay");
    expect(levelById("render")!.score).toBe("area×delay");
    const lv = levelById("render")!;
    expect(scoreOf(lv, { gates: 15, critical: 17 })).toBe(255);
    expect(starsFor(lv, { gates: 15, critical: 17 })).toBe(3);
  });

  it("a ripple adder solves the lookahead level but is three times slower than par", () => {
    const level = levelById("cla4")!;
    // the ripple adder of Full Adders from the Arithmetic chapter has the same pins
    const r = runLevel(level, withRef("cla4", "adder4"));
    expect(r.pass).toBe(true);
    expect(r.critical).toBeGreaterThanOrEqual(3 * level.par);
    expect(starsFor(level, r)).toBe(1);
    const fast = runLevel(level, withRef("cla4"));
    expect(fast.critical).toBe(level.par);
    // lookahead buys speed with gates
    expect(fast.critical).toBeLessThan(r.critical);
  });

  it("pipelining: no registers fails, a forgotten register on C fails, a register only at the end passes slowly", () => {
    const comb = kit("pipe");
    const a1 = comb.add("add", { bits: 4 });
    const a2 = comb.add("add", { bits: 4 });
    comb.w("io_A.o", `${a1}.a`);
    comb.w("io_B.o", `${a1}.b`);
    comb.w(`${a1}.s`, `${a2}.a`);
    comb.w("io_C.o", `${a2}.b`);
    comb.w(`${a2}.s`, "io_Y.i");
    expect(comb.run().pass).toBe(false);

    // register after the first adder, but C goes straight in: last tick's A + B meets this tick's C
    const skew = kit("pipe");
    const s1 = skew.add("add", { bits: 4 });
    const s2 = skew.add("add", { bits: 4 });
    const r = skew.add("reg", { bits: 4 });
    skew.w("io_A.o", `${s1}.a`);
    skew.w("io_B.o", `${s1}.b`);
    skew.w(`${s1}.s`, `${r}.d`);
    skew.w("io_CLK.o", `${r}.clk`);
    skew.w(`${r}.q`, `${s2}.a`);
    skew.w("io_C.o", `${s2}.b`);
    skew.w(`${s2}.s`, "io_Y.i");
    expect(skew.run().pass).toBe(false);

    // the whole sum, then one register: right answer, right tick, but the clock still waits for two adders
    const late = kit("pipe");
    const l1 = late.add("add", { bits: 4 });
    const l2 = late.add("add", { bits: 4 });
    const lr = late.add("reg", { bits: 4 });
    late.w("io_A.o", `${l1}.a`);
    late.w("io_B.o", `${l1}.b`);
    late.w(`${l1}.s`, `${l2}.a`);
    late.w("io_C.o", `${l2}.b`);
    late.w(`${l2}.s`, `${lr}.d`);
    late.w("io_CLK.o", `${lr}.clk`);
    late.w(`${lr}.q`, "io_Y.i");
    const res = late.run();
    expect(res.pass).toBe(true);
    expect(res.critical).toBe(4);
    expect(starsFor(late.level, res)).toBeLessThan(3);
  });

  it("the cache trace has hits and misses (and conflicts), and 'always miss' fails", () => {
    expect(CACHE_HITS).toBeGreaterThan(4);
    expect(CACHE_HITS).toBeLessThan(CACHE_TRACE.length - 4);
    const k = kit("cache");
    const z = k.add("const", { bits: 1, value: 0 });
    k.w(`${z}.o`, "io_HIT.i");
    expect(k.run().pass).toBe(false);
  });

  it("a 1-bit predictor (guess what happened last time) is not enough", () => {
    const k = kit("predict");
    const f = k.add("dff");
    k.w("io_T.o", `${f}.d`);
    k.w("io_CLK.o", `${f}.clk`);
    k.w(`${f}.q`, "io_P.i");
    expect(k.run().pass).toBe(false);
  });
});

describe("the GPU finale", () => {
  it("the shapes are what the stories say", () => {
    expect(Array.from({ length: 16 }, (_, x) => fold(x))).toEqual([7, 6, 5, 4, 3, 2, 1, 0, 0, 1, 2, 3, 4, 5, 6, 7]);
    // symmetric about the middle of the screen
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        expect(inCircle(x, y)).toBe(inCircle(15 - x, y));
        expect(inTriangle(x, y)).toBe(inTriangle(15 - x, y));
      }
    expect(inTriangle(7, 1) && inTriangle(8, 1) && !inTriangle(7, 0)).toBeTruthy();
    expect(new Set(FINALE_IMAGE).size).toBe(4);
  });

  it("the reference GPU paints the target frame on the Screen and earns the GPU milestone", () => {
    const level = levelById("render")!;
    const p = withRef("render");
    const e = new Engine();
    e.compile(p, p.main);
    const r = runLevel(level, p);
    expect(r.pass).toBe(true);
    expect(r.cases).toHaveLength(256);
    // drive a live engine the way the ceremony does, then the workshop milestone check agrees
    const clk = p.circuits[p.main]!.parts.find((x) => x.label === "CLK")!;
    for (let i = 0; i < 256; i++) {
      e.setInput(clk.id, 1);
      e.setInput(clk.id, 0);
    }
    const fb = e.nodeByKey.get(SCREEN_ID)!.state.fb as Uint8Array;
    expect([...fb]).toEqual(FINALE_IMAGE);
    expect(fb[8 * 16 + 8]).toBe(finalePixel(8, 8));
    expect(CHECKS.gpu!({ engine: e, circuit: p.circuits[p.main]!, project: p, watch: newWatch() }).done).toBe(true);
  });

  it("a shader without a scanner paints one pixel at most, and fails", () => {
    const k = kit("render");
    const one = k.add("const", { bits: 3, value: 2 });
    k.w(`${one}.o`, `${SCREEN_ID}.c`);
    k.w("io_CLK.o", `${SCREEN_ID}.clk`);
    const r = k.run();
    expect(r.pass).toBe(false);
    expect(r.cases.filter((c) => c.pass).length).toBeLessThan(256);
  });

  it("is the last level, and the GPU is the last node of the map", () => {
    expect(LEVELS.at(-1)!.id).toBe("render");
    const gpu = NODES.find((x) => x.id === "ms-gpu")!;
    expect(gpu.deps).toContain("lv-render");
    for (const x of NODES) {
      if (x !== gpu) expect(x.tier, x.id).toBeLessThan(gpu.tier);
      expect(x.deps, x.id).not.toContain("ms-gpu");
    }
    expect(REFERENCES.render).toBeDefined();
  });
});
