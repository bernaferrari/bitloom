import { describe, expect, it } from "vitest";
import { buildLevelProject, runLevel } from "./runner";
import { levelById } from "./levels";
import type { Part, Project } from "../model/types";

let n = 0;
function solve(levelId: string, fn: (add: (kind: string, props?: Part["props"]) => string, wire: (a: string, ap: string, b: string, bp: string) => void) => void): Project {
  const level = levelById(levelId)!;
  const p = buildLevelProject(level);
  const main = p.circuits[p.main]!;
  const add = (kind: string, props: Part["props"] = {}) => {
    const id = `t${n++}`;
    main.parts.push({ id, kind, x: 0, y: n * 6, rot: 0, props });
    return id;
  };
  const wire = (a: string, ap: string, b: string, bp: string) => main.wires.push({ id: `w${n++}`, from: { part: a, pin: ap }, to: { part: b, pin: bp } });
  fn(add, wire);
  return p;
}

describe("campaign levels are solvable", () => {
  it("wire", () => {
    const p = solve("wire", (_a, w) => w("io_A", "o", "io_Y", "i"));
    expect(runLevel(levelById("wire")!, p).pass).toBe(true);
  });

  it("rejects a wrong answer", () => {
    const p = solve("not", (_a, w) => w("io_A", "o", "io_Y", "i"));
    const r = runLevel(levelById("not")!, p);
    expect(r.pass).toBe(false);
    expect(r.cases.some((c) => !c.pass)).toBe(true);
  });

  it("NOT from NAND at par", () => {
    const p = solve("not", (add, w) => {
      const g = add("nand");
      w("io_A", "o", g, "i0");
      w("io_A", "o", g, "i1");
      w(g, "o", "io_Y", "i");
    });
    const r = runLevel(levelById("not")!, p);
    expect(r.pass).toBe(true);
    expect(r.gates).toBe(1);
  });

  it("SR latch from NANDs (sequential)", () => {
    const p = solve("latch", (add, w) => {
      const ns = add("nand");
      const nr = add("nand");
      const q = add("nand");
      const qn = add("nand");
      w("io_S", "o", ns, "i0");
      w("io_S", "o", ns, "i1");
      w("io_R", "o", nr, "i0");
      w("io_R", "o", nr, "i1");
      w(ns, "o", q, "i0");
      w(qn, "o", q, "i1");
      w(nr, "o", qn, "i0");
      w(q, "o", qn, "i1");
      w(q, "o", "io_Q", "i");
    });
    const r = runLevel(levelById("latch")!, p);
    expect(r.pass).toBe(true);
    expect(r.gates).toBe(4);
  });

  it("checkerboard shader", () => {
    const p = solve("checker", (add, w) => {
      const sx = add("split", { bits: 4 });
      const sy = add("split", { bits: 4 });
      const x = add("xor");
      w("io_X", "o", sx, "i");
      w("io_Y", "o", sy, "i");
      w(sx, "b2", x, "i0");
      w(sy, "b2", x, "i1");
      w(x, "o", "io_C", "i");
    });
    expect(runLevel(levelById("checker")!, p).pass).toBe(true);
  });

  it("blend (shift by wiring)", () => {
    const p = solve("blend", (add, w) => {
      const a = add("add", { bits: 4 });
      const s = add("split", { bits: 4 });
      const m = add("merge", { bits: 4 });
      w("io_A", "o", a, "a");
      w("io_B", "o", a, "b");
      w(a, "s", s, "i");
      w(s, "b1", m, "b0");
      w(s, "b2", m, "b1");
      w(s, "b3", m, "b2");
      w(a, "co", m, "b3");
      w(m, "o", "io_M", "i");
    });
    expect(runLevel(levelById("blend")!, p).pass).toBe(true);
  });

  it("4-bit ALU with a mux", () => {
    const p = solve("alu", (add, w) => {
      const sum = add("add", { bits: 4 });
      const and = add("and", { bits: 4 });
      const or = add("or", { bits: 4 });
      const xor = add("xor", { bits: 4 });
      const mux = add("mux", { bits: 4, sel: 2 });
      for (const g of [and, or, xor]) {
        w("io_A", "o", g, "i0");
        w("io_B", "o", g, "i1");
      }
      w("io_A", "o", sum, "a");
      w("io_B", "o", sum, "b");
      w(sum, "s", mux, "d0");
      w(and, "o", mux, "d1");
      w(or, "o", mux, "d2");
      w(xor, "o", mux, "d3");
      w("io_OP", "o", mux, "s");
      w(mux, "o", "io_Y", "i");
    });
    const r = runLevel(levelById("alu")!, p);
    expect(r.pass).toBe(true);
    expect(r.gates).toBe(3);
  });
});

describe("phone layout for small puzzles", () => {
  it("brings switches and lights closer, and the reference still passes", async () => {
    const { placeReference, referenceWidth } = await import("./solutions");
    for (const id of ["wire", "not", "and", "or", "anotb", "gate", "dec1", "xor"]) {
      const level = levelById(id)!;
      const wide = buildLevelProject(level);
      // Same rule as the phone layout in LevelPanel: room for the reference, never wider than the default.
      const gap = Math.max(10, (referenceWidth(id) ?? 0) + 6);
      const p = buildLevelProject(level, gap < 22 ? { gap } : {});
      const main = p.circuits[p.main]!;
      const span = (c: typeof main) => Math.max(...c.parts.map((x) => x.x)) - Math.min(...c.parts.map((x) => x.x));
      expect(span(main)).toBeLessThanOrEqual(span(wide.circuits[wide.main]!));
      const ref = placeReference(level, main, p, "full", "r_");
      main.parts.push(...ref.parts);
      main.wires.push(...ref.wires);
      expect(runLevel(level, p).pass, id).toBe(true);
    }
  });
});
