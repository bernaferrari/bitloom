import { describe, expect, it } from "vitest";
import { diagnose } from "./diagnose";
import { levelById, type Level } from "./levels";
import { buildLevelProject, runLevel } from "./runner";
import type { Circuit, Part, Project } from "../model/types";

let n = 0;
function build(levelId: string, fn: (add: (kind: string) => string, wire: (a: string, ap: string, b: string, bp: string) => void) => void): { level: Level; p: Project; c: Circuit } {
  const level = levelById(levelId)!;
  const p = buildLevelProject(level);
  const c = p.circuits[p.main]!;
  const add = (kind: string, props: Part["props"] = {}) => {
    const id = `d${n++}`;
    c.parts.push({ id, kind, x: 0, y: n * 6, rot: 0, props });
    return id;
  };
  const wire = (a: string, ap: string, b: string, bp: string) => c.wires.push({ id: `w${n++}`, from: { part: a, pin: ap }, to: { part: b, pin: bp } });
  fn(add, wire);
  return { level, p, c };
}

const why = (levelId: string, fn: Parameters<typeof build>[1]) => {
  const { level, p, c } = build(levelId, fn);
  return diagnose(level, runLevel(level, p), c);
};

describe("diagnosis: why it failed, in one sentence", () => {
  it("says nothing when it works", () => {
    expect(why("wire", (_a, w) => w("io_A", "o", "io_Y", "i"))).toBeNull();
  });

  it("an output with no wire", () => {
    expect(why("not", (add) => void add("nand"))).toMatchObject({ key: "unwiredOut", vars: { name: "Y" } });
  });

  it("an input with no wire", () => {
    const d = why("and", (add, w) => {
      const g = add("nand");
      w("io_A", "o", g, "i0");
      w("io_A", "o", g, "i1");
      w(g, "o", "io_Y", "i");
    });
    expect(d).toMatchObject({ key: "unwiredIn", vars: { name: "B" } });
  });

  it("something floating (a gate input left open)", () => {
    const d = why("not", (add, w) => {
      const g = add("nand");
      w("io_A", "o", g, "i0");
      w(g, "o", "io_Y", "i");
    });
    expect(d?.key).toBe("floating");
  });

  it("an output stuck at one value", () => {
    const d = why("xor", (add, w) => {
      const k = add("const");
      w("io_A", "o", k, "x"); // touches A so it isn't "unwired", but goes nowhere useful
      w("io_B", "o", k, "y");
      w(k, "o", "io_Y", "i");
    });
    expect(d).toMatchObject({ key: "stuck", vars: { name: "Y" } });
  });

  it("exactly backwards: one NOT too many", () => {
    // NAND alone where AND is wanted
    const d = why("and", (add, w) => {
      const g = add("nand");
      w("io_A", "o", g, "i0");
      w("io_B", "o", g, "i1");
      w(g, "o", "io_Y", "i");
    });
    expect(d?.key).toBe("inverted");
  });

  it("OR where XOR is wanted", () => {
    const d = why("xor", (add, w) => {
      const a = add("nand");
      const b = add("nand");
      const g = add("nand");
      w("io_A", "o", a, "i0");
      w("io_A", "o", a, "i1");
      w("io_B", "o", b, "i0");
      w("io_B", "o", b, "i1");
      w(a, "o", g, "i0");
      w(b, "o", g, "i1");
      w(g, "o", "io_Y", "i");
    });
    expect(d).toMatchObject({ key: "orXor", vars: { a: "A", b: "B" } });
    expect(d?.row).toBe(3);
  });

  it("an input the output ignores", () => {
    // Y = NOT A for "A and not B": never looks at B (wired only to a dead-end gate)
    const d = why("anotb", (add, w) => {
      const g = add("nand");
      const dead = add("nand");
      w("io_A", "o", g, "i0");
      w("io_A", "o", g, "i1");
      w("io_B", "o", dead, "i0");
      w(g, "o", "io_Y", "i");
    });
    expect(d).toMatchObject({ key: "ignores", vars: { out: "Y", in: "B" } });
  });

  it("two outputs swapped", () => {
    // half adder with S and C crossed: C gets XOR, S gets AND
    const d = why("half", (add, w) => {
      const x = add("xor");
      const a = add("and");
      for (const g of [x, a]) {
        w("io_A", "o", g, "i0");
        w("io_B", "o", g, "i1");
      }
      w(x, "o", "io_C", "i");
      w(a, "o", "io_S", "i");
    });
    expect(d).toMatchObject({ key: "swapped" });
  });

  it("one output right, the other not", () => {
    const d = why("half", (add, w) => {
      const x = add("xor");
      const o = add("or");
      for (const g of [x, o]) {
        w("io_A", "o", g, "i0");
        w("io_B", "o", g, "i1");
      }
      w(x, "o", "io_S", "i");
      w(o, "o", "io_C", "i");
    });
    // C = OR instead of AND: wrong on the two 'different' rows only
    expect(d).toMatchObject({ key: "oneOutput", vars: { ok: "S", bad: "C" } });
  });

  it("a latch that only copies its input (no loop)", () => {
    const d = why("norlatch", (add, w) => {
      w("io_S", "o", "io_Q", "i");
      w("io_R", "o", add("nor"), "i0");
    });
    // no loop at all: the structural check speaks first
    expect(d).toMatchObject({ key: "noLoop" });
  });

  it("one wrong row", () => {
    // mux built as (A AND NOT S) OR B: wrong only at A=0, B=1, S=0
    const d = why("mux", (add, w) => {
      const ns = add("not");
      const a = add("and");
      const o = add("or");
      w("io_S", "o", ns, "i0");
      w("io_A", "o", a, "i0");
      w(ns, "o", a, "i1");
      w(a, "o", o, "i0");
      w("io_B", "o", o, "i1");
      w(o, "o", "io_Y", "i");
    });
    expect(d).toMatchObject({ key: "oneRow", vars: { row: "A=0 B=1 S=0" } });
  });

  it("a loop that never settles", () => {
    const level = levelById("not")!;
    expect(diagnose(level, { cases: [], pass: false, oscillating: true })).toMatchObject({ key: "oscillating" });
  });

  it("leaves an exhausted simulation inconclusive", () => {
    const level = levelById("not")!;
    expect(diagnose(level, { cases: [], pass: false, oscillating: true, settleFailure: "budget" })).toMatchObject({ key: "budget" });
  });

  it("falls back to a count", () => {
    const level = levelById("mux")!;
    const cases = [0, 1, 2, 3, 4, 5, 6, 7].map((v) => {
      const [a, b, sel] = [v >> 2, (v >> 1) & 1, v & 1];
      const want = sel ? b : a;
      const got = v === 1 || v === 6 ? 1 - want : want;
      return { inputs: { A: a, B: b, S: sel }, expected: { Y: want }, got: { Y: got } as Record<string, number | "X">, pass: got === want };
    });
    expect(diagnose(level, { cases, pass: false, oscillating: false })).toMatchObject({ key: "generic", vars: { n: 2 } });
  });
});

describe("diagnosis: wiring mix-ups", () => {
  it("two inputs in each other's places", () => {
    // 'A and not B' built as 'B and not A'
    const d = why("anotb", (add, w) => {
      const na = add("nand");
      const g = add("nand");
      const n2 = add("nand");
      w("io_A", "o", na, "i0");
      w("io_A", "o", na, "i1");
      w("io_B", "o", g, "i0");
      w(na, "o", g, "i1");
      w(g, "o", n2, "i0");
      w(g, "o", n2, "i1");
      w(n2, "o", "io_Y", "i");
    });
    expect(d).toMatchObject({ key: "inputsSwapped", vars: { a: "A", b: "B" } });
  });
});

describe("diagnosis: memory", () => {
  it("a NOR latch read from the wrong side", () => {
    const d = why("norlatch", (add, w) => {
      const qn = add("nor");
      const q = add("nor");
      w("io_S", "o", qn, "i0");
      w(q, "o", qn, "i1");
      w("io_R", "o", q, "i0");
      w(qn, "o", q, "i1");
      w(qn, "o", "io_Q", "i");
    });
    expect(d).toMatchObject({ key: "invertedLoop", vars: { name: "Q" } });
  });
});

describe("diagnosis: memory without a loop", () => {
  it("one NOR, no feedback", () => {
    const d = why("norlatch", (add, w) => {
      const g = add("nor");
      w("io_S", "o", g, "i0");
      w("io_R", "o", g, "i1");
      w(g, "o", "io_Q", "i");
    });
    expect(d?.key).toBe("noLoop");
  });
  it("a loop that copies S (so Q follows S)", () => {
    // Q = OR(S, AND(Q, S)) — loops, but only ever mirrors S
    const d = why("norlatch", (add, w) => {
      const a = add("and");
      const o = add("or");
      w("io_S", "o", o, "i0");
      w(a, "o", o, "i1");
      w(o, "o", a, "i0");
      w("io_S", "o", a, "i1");
      w("io_R", "o", add("nor"), "i0");
      w(o, "o", "io_Q", "i");
    });
    expect(d).toMatchObject({ key: "follows", vars: { out: "Q", in: "S" } });
  });
});
