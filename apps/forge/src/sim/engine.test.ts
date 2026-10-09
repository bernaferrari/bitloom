import { describe, expect, it } from "vitest";
import { Engine } from "./engine";
import type { Circuit, Part, Project, Wire } from "../model/types";

let n = 0;
const part = (kind: string, props: Part["props"] = {}, label?: string): Part => ({ id: `p${n++}`, kind, x: 0, y: n * 4, rot: 0, props, label });
const wire = (a: Part, ap: string, b: Part, bp: string): Wire => ({ id: `w${n++}`, from: { part: a.id, pin: ap }, to: { part: b.id, pin: bp } });
const circuit = (id: string, parts: Part[], wires: Wire[], extra: Partial<Circuit> = {}): Circuit => ({ id, name: id, parts, wires, notes: [], ...extra });
const project = (...cs: Circuit[]): Project => ({ id: "t", name: "t", main: cs[0]!.id, circuits: Object.fromEntries(cs.map((c) => [c.id, c])), updatedAt: 0 });

const out = (e: Engine, led: Part) => {
  const net = e.netAt(led.id, "i", "in");
  const { v, u } = e.value(net, 1);
  return u ? "X" : v;
};

describe("engine", () => {
  it("evaluates basic gates", () => {
    const a = part("switch");
    const b = part("switch");
    const g = part("xor");
    const l = part("led");
    const e = new Engine();
    e.compile(project(circuit("m", [a, b, g, l], [wire(a, "o", g, "i0"), wire(b, "o", g, "i1"), wire(g, "o", l, "i")])), "m");
    expect(out(e, l)).toBe(0);
    e.setInput(a.id, 1);
    expect(out(e, l)).toBe(1);
    e.setInput(b.id, 1);
    expect(out(e, l)).toBe(0);
  });

  it("floating inputs read as X, dominated by controlling values", () => {
    const a = part("switch");
    const g = part("and");
    const l = part("led");
    const e = new Engine();
    e.compile(project(circuit("m", [a, g, l], [wire(a, "o", g, "i0"), wire(g, "o", l, "i")])), "m");
    expect(out(e, l)).toBe(0); // 0 AND X = 0
    e.setInput(a.id, 1);
    expect(out(e, l)).toBe("X");
  });

  it("holds state in a NAND SR latch", () => {
    const s = part("switch");
    const r = part("switch");
    const n1 = part("nand");
    const n2 = part("nand");
    const q = part("led");
    const e = new Engine();
    e.compile(
      project(
        circuit(
          "m",
          [s, r, n1, n2, q],
          [wire(s, "o", n1, "i0"), wire(n2, "o", n1, "i1"), wire(r, "o", n2, "i1"), wire(n1, "o", n2, "i0"), wire(n1, "o", q, "i")],
        ),
      ),
      "m",
    );
    // active-low: S̅=0 sets
    e.setInput(r.id, 1);
    e.setInput(s.id, 0);
    expect(out(e, q)).toBe(1);
    e.setInput(s.id, 1);
    expect(out(e, q)).toBe(1);
    e.setInput(r.id, 0);
    expect(out(e, q)).toBe(0);
    e.setInput(r.id, 1);
    expect(out(e, q)).toBe(0);
    expect(e.oscillating).toBe(false);
  });

  it("detects oscillation in a ring oscillator", () => {
    const g = part("not");
    const e = new Engine();
    e.compile(project(circuit("m", [g], [wire(g, "o", g, "i0")])), "m");
    // X stays X in a lone inverter loop; force known with a NOR seeded by a switch
    const s = part("switch");
    const nor = part("nor");
    e.compile(project(circuit("m", [s, nor], [wire(s, "o", nor, "i0"), wire(nor, "o", nor, "i1")])), "m");
    e.setInput(s.id, 0);
    expect(e.oscillating).toBe(false); // X loop is stable
    e.setInput(s.id, 1);
    e.setInput(s.id, 0);
    expect(e.oscillating).toBe(true);
  });

  it("flattens custom chips including nested ones", () => {
    const ia = part("switch", {}, "a");
    const ib = part("switch", {}, "b");
    const nand = part("nand");
    const o = part("led", {}, "y");
    const nandChip = circuit("nandchip", [ia, ib, nand, o], [wire(ia, "o", nand, "i0"), wire(ib, "o", nand, "i1"), wire(nand, "o", o, "i")], {
      isChip: true,
    });
    // NOT from NAND chip
    const ni = part("switch", {}, "in");
    const inst = part("chip", { circuit: "nandchip" });
    const no = part("led", {}, "out");
    const notChip = circuit("notchip", [ni, inst, no], [wire(ni, "o", inst, ia.id), wire(ni, "o", inst, ib.id), wire(inst, o.id, no, "i")], {
      isChip: true,
    });
    const s = part("switch");
    const top = part("chip", { circuit: "notchip" });
    const l = part("led");
    const e = new Engine();
    e.compile(project(circuit("m", [s, top, l], [wire(s, "o", top, ni.id), wire(top, no.id, l, "i")]), nandChip, notChip), "m");
    expect(out(e, l)).toBe(1);
    e.setInput(s.id, 1);
    expect(out(e, l)).toBe(0);
    expect(e.stats().gates).toBe(1);
  });

  it("counts with a clocked counter and preserves state across recompiles", () => {
    const clk = part("clock");
    const c = part("counter", { bits: 4 });
    const d = part("probe", { bits: 4 });
    const p = project(circuit("m", [clk, c, d], [wire(clk, "o", c, "clk"), wire(c, "q", d, "i")]));
    const e = new Engine();
    e.compile(p, "m");
    for (let i = 0; i < 6; i++) e.tick();
    expect(e.value(e.netAt(d.id, "i", "in"), 4).v).toBe(3);
    e.compile({ ...p }, "m");
    expect(e.value(e.netAt(d.id, "i", "in"), 4).v).toBe(3);
  });

  it("shifts correctly through a DFF chain on one edge", () => {
    const s = part("switch");
    const clk = part("clock");
    const f1 = part("dff");
    const f2 = part("dff");
    const l = part("led");
    const e = new Engine();
    e.compile(
      project(
        circuit(
          "m",
          [s, clk, f1, f2, l],
          [wire(s, "o", f1, "d"), wire(f1, "q", f2, "d"), wire(clk, "o", f1, "clk"), wire(clk, "o", f2, "clk"), wire(f2, "q", l, "i")],
        ),
      ),
      "m",
    );
    e.setInput(s.id, 1);
    e.tick(); // rising
    expect(out(e, l)).toBe(0);
    e.tick();
    e.tick(); // second rising
    expect(out(e, l)).toBe(1);
  });

  it("slow motion propagates one gate delay per step and finds the critical path", () => {
    const a = part("switch");
    const n1 = part("not");
    const n2 = part("not");
    const n3 = part("not");
    const l = part("led");
    const e = new Engine();
    e.compile(project(circuit("m", [a, n1, n2, n3, l], [wire(a, "o", n1, "i0"), wire(n1, "o", n2, "i0"), wire(n2, "o", n3, "i0"), wire(n3, "o", l, "i")])), "m");
    expect(out(e, l)).toBe(1);
    e.setSlowmo(true);
    e.setInput(a.id, 1);
    expect(out(e, l)).toBe(1);
    expect(e.busy).toBe(true);
    e.stepWave(); // switch output
    e.stepWave(); // n1
    e.stepWave(); // n2
    expect(out(e, l)).toBe(1);
    e.stepWave(); // n3
    expect(out(e, l)).toBe(0);
    expect(e.busy).toBe(false);
    const st = e.stats();
    expect(st.critical).toBe(3);
    expect(st.path).toEqual([n3.id, n2.id, n1.id, a.id]);
  });
});
