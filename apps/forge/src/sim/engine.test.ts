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
    expect(e.settleFailure).toBe("feedback");
    e.setInput(s.id, 1);
    expect(e.settleFailure).toBeNull();
  });

  it.each([1_999, 2_100, 10_000])("propagates through %i inverters without reporting oscillation", (length) => {
    const input = part("switch");
    const gates = Array.from({ length }, () => part("not"));
    const led = part("led");
    const wires = gates.map((gate, i) => wire(gates[i - 1] ?? input, "o", gate, "i0"));
    wires.push(wire(gates[length - 1]!, "o", led, "i"));
    const e = new Engine();
    // Output first forces the critical path walk to traverse the entire chain.
    e.compile(project(circuit("m", [input, ...gates, led].reverse(), wires)), "m");
    expect(e.stats().critical).toBe(length);
    expect(e.stats().loops).toBe(false);
    expect(out(e, led)).toBe(length % 2);
    e.setInput(input.id, 1);
    expect(out(e, led)).toBe(1 - length % 2);
    expect(e.oscillating).toBe(false);
  });

  it("lets unequal paths reconverge on the same gate after 2,000 waves", () => {
    const input = part("switch");
    const gates = Array.from({ length: 2_000 }, () => part("not"));
    const xor = part("xor");
    const led = part("led");
    const wires = gates.map((gate, i) => wire(gates[i - 1] ?? input, "o", gate, "i0"));
    wires.push(wire(gates[1_998]!, "o", xor, "i0"), wire(gates[1_999]!, "o", xor, "i1"), wire(xor, "o", led, "i"));
    const e = new Engine();
    e.compile(project(circuit("m", [input, ...gates, xor, led], wires)), "m");
    // Consecutive inverter outputs are complementary once both paths settle.
    expect(out(e, led)).toBe(1);
    expect(e.oscillating).toBe(false);
    e.setInput(input.id, 1);
    expect(out(e, led)).toBe(1);
    expect(e.oscillating).toBe(false);
  });

  it("still stops a real oscillator in a large design, including on recompile", () => {
    const input = part("switch");
    const nor = part("nor");
    const idle = Array.from({ length: 2_100 }, () => part("not"));
    const p = project(circuit("m", [input, nor, ...idle], [
      wire(input, "o", nor, "i0"), wire(nor, "o", nor, "i1"),
    ]));
    const e = new Engine();
    e.compile(p, p.main);
    e.setInput(input.id, 1);
    e.setInput(input.id, 0);
    expect(e.stats().loops).toBe(true);
    expect(e.oscillating).toBe(true);
    expect(e.busy).toBe(false);
    e.compile(p, p.main);
    expect(e.oscillating).toBe(true);
    e.setInput(input.id, 1);
    expect(e.oscillating).toBe(false);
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


// Four staggered changes through a common tail exceed the long-path work
// budget. There is no recurrence, even with an unrelated stable X loop.
it.each([false,true])("distinguishes reconverging work from proven feedback (idle loop %s)", (idleLoop) => {
  const input = part("switch");
  const prefix = Array.from({length:2010},()=>part("not"));
  const xor = part("xor",{ inputs:4 });
  const tail = Array.from({length:128},()=>part("not"));
  const parts = [input,...prefix,xor,...tail];
  const wires = [
    ...prefix.map((gate,i)=>wire(prefix[i-1] ?? input,"o",gate,"i0")),
    ...[2000,2003,2006,2009].map((index,i)=>wire(prefix[index]!,"o",xor,"i"+i)),
    ...tail.map((gate,i)=>wire(tail[i-1] ?? xor,"o",gate,"i0")),
  ];
  if (idleLoop) {
    const idle = part("not");
    parts.push(idle);
    wires.push(wire(idle,"o",idle,"i0"));
  }
  const p = project(circuit("m",parts,wires));
  const e = new Engine();
  e.compile(p,p.main);
  expect(e.stats().loops).toBe(idleLoop);
  expect(e.settleFailure).toBeNull();
  e.setInput(input.id,1);
  expect(e.busy).toBe(false);
  expect(e.oscillating).toBe(true);
  expect(e.settleFailure).toBe("budget");
  e.reset();
  expect(e.settleFailure).toBeNull();
});
