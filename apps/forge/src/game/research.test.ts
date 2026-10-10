import { describe, expect, it } from "vitest";
import { NODES } from "./research";
import { CHECKS, newWatch } from "./milestones";
import { LEVELS } from "./levels";
import { TOPICS } from "../course/syllabus";
import { LIBRARY } from "../model/library";
import { EXAMPLES } from "./examples";
import { Engine } from "../sim/engine";
import type { Part, Project, Wire } from "../model/types";
import { PUZZLES } from "../cpu8/puzzles";

describe("research tree", () => {
  it("is well formed: deps exist, point backwards, refs are real", () => {
    const ids = new Set(NODES.map((n) => n.id));
    expect(ids.size).toBe(NODES.length);
    for (const n of NODES) {
      for (const d of n.deps) {
        expect(ids.has(d), `${n.id} -> ${d}`).toBe(true);
        expect(NODES.find((x) => x.id === d)!.tier, `${d} before ${n.id}`).toBeLessThan(n.tier);
      }
      if (n.kind === "level") expect(LEVELS.some((l) => l.id === n.ref), n.ref).toBe(true);
      if (n.kind === "topic") expect(TOPICS.some((t) => t.id === n.ref), n.ref).toBe(true);
      if (n.kind === "milestone") expect(CHECKS[n.ref], n.ref).toBeTypeOf("function");
      if (n.kind === "program") expect(PUZZLES.some((p) => p.id === n.ref), n.ref).toBe(true);
      for (const p of n.unlocks ?? []) expect(LIBRARY[p], p).toBeDefined();
    }
  });
  it("covers every campaign level and every course topic", () => {
    for (const l of LEVELS) expect(NODES.some((n) => n.kind === "level" && n.ref === l.id), l.id).toBe(true);
    for (const t of TOPICS) expect(NODES.some((n) => n.kind === "topic" && n.ref === t.id), t.id).toBe(true);
  });
  it("is fully reachable, ending in the GPU", () => {
    const done = new Set<string>();
    let changed = true;
    while (changed) {
      changed = false;
      for (const n of NODES) if (!done.has(n.id) && n.deps.every((d) => done.has(d))) {
        done.add(n.id);
        changed = true;
      }
    }
    expect(done.size).toBe(NODES.length);
    expect(done.has("ms-gpu")).toBe(true);
  });
  it("weaves every programming puzzle into the CPU chapter: code a little, build a little, run it on your build", () => {
    for (const p of PUZZLES) expect(NODES.some((n) => n.kind === "program" && n.ref === p.id), p.id).toBe(true);
    const tier = (id: string) => NODES.find((n) => n.id === id)!.tier;
    // you program before you build the first CPU part, and the last puzzles come after the finale's prerequisites
    expect(tier("pg-echo")).toBeLessThan(tier("lv-decode"));
    expect(tier("pg-countdown")).toBeLessThan(tier("lv-breath"));
    expect(tier("lv-loops")).toBeLessThan(tier("pg-sum"));
    expect(tier("lv-memio")).toBeLessThan(tier("pg-reverse"));
    expect(tier("lv-minibeta")).toBeLessThan(tier("pg-double-call"));
    // the CPU chapter comes after the state machines
    expect(NODES.find((n) => n.id === "lv-decode")!.deps).toContain("lv-lock");
  });
  it("never leaves you without an objective: every node's parts appear before milestones need them", () => {
    // milestones that need a part must come after the node that unlocks it
    const needs: Record<string, string> = { digit: "seg7", sum: "probe", blink: "clock", count: "hex", ram: "ram", pixels: "screen" };
    const unlockAt = new Map<string, number>();
    for (const n of NODES) for (const p of n.unlocks ?? []) unlockAt.set(p, Math.min(unlockAt.get(p) ?? 99, n.tier));
    for (const [m, part] of Object.entries(needs)) {
      const node = NODES.find((n) => n.id === `ms-${m}`)!;
      expect(unlockAt.get(part)! <= node.tier, `${m} needs ${part}`).toBe(true);
    }
  });
});

let k = 0;
const part = (kind: string, props: Part["props"] = {}): Part => ({ id: `p${k++}`, kind, x: 0, y: k * 6, rot: 0, props });
const w = (a: Part, ap: string, b: Part, bp: string): Wire => ({ id: `w${k++}`, from: { part: a.id, pin: ap }, to: { part: b.id, pin: bp } });
const proj = (parts: Part[], wires: Wire[]): Project => ({ id: "t", name: "t", main: "m", circuits: { m: { id: "m", name: "m", parts, wires, notes: [] } }, updatedAt: 0 });
const ctx = (p: Project, e: Engine, watch = newWatch()) => ({ engine: e, circuit: p.circuits[p.main]!, project: p, watch });

describe("milestones detect real behaviour", () => {
  it("light, digit, sum", () => {
    const one = part("const", { bits: 1, value: 1 });
    const zero = part("const", { bits: 1, value: 0 });
    const led = part("led");
    const seg = part("seg7");
    const a = part("number", { bits: 4 });
    const b = part("number", { bits: 4 });
    const add = part("add", { bits: 4 });
    const pr = part("probe", { bits: 4 });
    const wires = [
      w(one, "o", led, "i"),
      ...["a", "b", "c"].map((s) => w(one, "o", seg, s)),
      ...["d", "e", "f", "g"].map((s) => w(zero, "o", seg, s)),
      w(a, "o", add, "a"),
      w(b, "o", add, "b"),
      w(add, "s", pr, "i"),
    ];
    const p = proj([one, zero, led, seg, a, b, add, pr], wires);
    const e = new Engine();
    e.compile(p, "m");
    expect(CHECKS.light!(ctx(p, e)).done).toBe(true);
    expect(CHECKS.digit!(ctx(p, e)).done).toBe(true);
    expect(CHECKS.sum!(ctx(p, e)).done).toBe(false);
    e.setInput(a.id, 7);
    e.setInput(b.id, 5);
    expect(CHECKS.sum!(ctx(p, e)).done).toBe(true);
  });

  it("blink and count need observation over time", () => {
    const clk = part("clock");
    const led = part("led");
    const ctr = part("counter", { bits: 4 });
    const hex = part("hex");
    const p = proj([clk, led, ctr, hex], [w(clk, "o", led, "i"), w(clk, "o", ctr, "clk"), w(ctr, "q", hex, "i")]);
    const e = new Engine();
    e.compile(p, "m");
    const watch = newWatch();
    expect(CHECKS.blink!(ctx(p, e, watch)).done).toBe(false);
    let counted = false;
    for (let i = 0; i < 40; i++) {
      e.tick();
      CHECKS.blink!(ctx(p, e, watch));
      counted ||= CHECKS.count!(ctx(p, e, watch)).done;
    }
    expect(CHECKS.blink!(ctx(p, e, watch)).done).toBe(true);
    expect(counted).toBe(true);
  });

  it("the GPU example completes the GPU milestone", () => {
    const p = EXAMPLES.find((x) => x.id === "gpu")!.build();
    const e = new Engine();
    e.compile(p, p.main);
    for (let i = 0; i < 600; i++) e.tick();
    const c = ctx(p, e);
    expect(CHECKS.pixels!(c).done).toBe(true);
    expect(CHECKS.gpu!(c).done).toBe(true);
  });
});
