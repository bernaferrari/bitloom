import { describe, expect, it } from "vitest";
import { LIBRARY, type EvalIO, type NodeState } from "./library";
import type { Part } from "./types";
import type { Project } from "./types";
import { Engine } from "../sim/engine";

function storage(kind: string, props: Part["props"] = {}) {
  const def = LIBRARY[kind]!;
  const state: NodeState = def.initState!(props);
  const evaluate = (iv: number[], iu = iv.map(() => 0)) => {
    const io: EvalIO = { iv, iu, ov: [], ou: [] };
    def.evaluate!(io, props, state);
    return io.ov.map((v, i) => ({ v, u: io.ou[i] }));
  };
  return { state, evaluate };
}

describe("sequential unknown values", () => {
  it("captures unknown D and its complement, holds it, and recovers on a known edge", () => {
    const dff = storage("dff");
    expect(dff.evaluate([1, 1], [1, 0])).toEqual([{ v: 0, u: 1 }, { v: 0, u: 1 }]);
    expect(dff.evaluate([0, 1])).toEqual([{ v: 0, u: 1 }, { v: 0, u: 1 }]);
    dff.evaluate([0, 0]);
    expect(dff.evaluate([1, 1])).toEqual([{ v: 1, u: 0 }, { v: 0, u: 0 }]);
  });

  it("merges hold and capture on a possible rising edge instead of silently holding", () => {
    const dff = storage("dff");
    expect(dff.evaluate([1, 0], [0, 1])[0]).toEqual({ v: 0, u: 1 });
    // Remaining at X is not a new edge when combinational logic settles.
    expect(dff.evaluate([0, 0], [0, 1])[0]).toEqual({ v: 0, u: 1 });
    dff.evaluate([0, 0]);
    expect(dff.evaluate([0, 1])[0]).toEqual({ v: 0, u: 0 });
  });

  it("stores a partial word and merges an unknown enable only where possibilities differ", () => {
    const reg = storage("reg", { bits: 4 });
    expect(reg.evaluate([9, 1, 1, 0], [2, 0, 0, 0])[0]).toEqual({ v: 9, u: 2 });
    reg.evaluate([13, 1, 0, 0]);
    expect(reg.evaluate([13, 0, 1, 0], [0, 1, 0, 0])[0]).toEqual({ v: 9, u: 6 });
    // A definitely disabled register does not capture an unknown data word.
    reg.evaluate([0, 0, 0, 0]);
    expect(reg.evaluate([0, 0, 1, 0], [15, 0, 0, 0])[0]).toEqual({ v: 9, u: 6 });
    expect(reg.evaluate([0, 0, 1, 1])[0]).toEqual({ v: 0, u: 0 });
  });

  it("an unknown asynchronous clear preserves known zero bits and known clear recovers", () => {
    const reg = storage("reg", { bits: 4 });
    reg.evaluate([9, 1, 1, 0]);
    expect(reg.evaluate([9, 1, 1, 0], [0, 0, 0, 1])[0]).toEqual({ v: 0, u: 9 });
    expect(reg.evaluate([9, 1, 1, 1])[0]).toEqual({ v: 0, u: 0 });
  });

  it("RAM stores and overwrites per-bit unknown masks independently by address", () => {
    const ram = storage("ram", { bits: 4, addr: 2 });
    expect(ram.evaluate([1, 9, 1, 1], [0, 2, 0, 0])[0]).toEqual({ v: 9, u: 2 });
    expect(ram.evaluate([0, 0, 0, 0])[0]).toEqual({ v: 0, u: 0 });
    expect(ram.evaluate([1, 13, 1, 1])[0]).toEqual({ v: 13, u: 0 });
  });

  it("uncertain RAM addresses can only write matching cells and preserve common read bits", () => {
    const ram = storage("ram", { bits: 4, addr: 2 });
    ram.evaluate([0, 9, 1, 1], [1, 0, 0, 0]);
    expect(ram.evaluate([0, 0, 0, 0])[0]).toEqual({ v: 0, u: 9 });
    expect(ram.evaluate([1, 0, 0, 0])[0]).toEqual({ v: 0, u: 9 });
    expect(ram.evaluate([2, 0, 0, 0])[0]).toEqual({ v: 0, u: 0 });
    // Both possible addresses contain a known zero in bits 1 and 2.
    expect(ram.evaluate([0, 0, 0, 0], [1, 0, 0, 0])[0]).toEqual({ v: 0, u: 9 });
  });

  it("unknown RAM write enable merges the old and possible new value", () => {
    const ram = storage("ram", { bits: 4, addr: 2 });
    expect(ram.evaluate([2, 9, 0, 1], [0, 0, 1, 0])[0]).toEqual({ v: 0, u: 9 });
    ram.evaluate([2, 0, 0, 0]);
    expect(ram.evaluate([2, 9, 1, 1])[0]).toEqual({ v: 9, u: 0 });
  });

  it("counter enable and clear uncertainty does not turn an uncertain count into a known number", () => {
    const counter = storage("counter", { bits: 4 });
    expect(counter.evaluate([0, 1, 0], [1, 0, 0])[0]).toEqual({ v: 0, u: 1 });
    expect(counter.evaluate([1, 1, 1])).toEqual([{ v: 0, u: 0 }, { v: 0, u: 0 }]);
  });

  it("keeps all 32 unknown bits unsigned and recovers when a known word overwrites them", () => {
    const reg = storage("reg", { bits: 32 });
    expect(reg.evaluate([0xffffffff, 1, 1, 0], [0xffffffff, 0, 0, 0])[0]).toEqual({ v: 0, u: 0xffffffff });
    reg.evaluate([0x80000000, 1, 0, 0]);
    expect(reg.evaluate([0x80000000, 1, 1, 0])[0]).toEqual({ v: 0x80000000, u: 0 });
  });
});

describe("storage through the actual simulation engine", () => {
  const part = (id: string, kind: string, props: Part["props"] = {}): Part => ({ id, kind, props, x: 0, y: 0, rot: 0 });
  const project = (parts: Part[], wires: [string, string, string, string][]): Project => ({
    id: "storage", name: "storage", main: "m", updatedAt: 0,
    circuits: { m: { id: "m", name: "m", notes: [], parts, wires: wires.map(([from, pin, to, input], i) => ({ id: `w${i}`, from: { part: from, pin }, to: { part: to, pin: input } })) } },
  });

  it("captures an unknown word instead of fabricating a known RAM value", () => {
    const p = project([part("clock", "switch"), part("write", "const", { bits: 1, value: 1 }), part("address", "const", { bits: 2, value: 0 }), part("ram", "ram", { bits: 4, addr: 2 })], [
      ["clock", "o", "ram", "clk"], ["write", "o", "ram", "we"], ["address", "o", "ram", "a"],
    ]);
    const engine = new Engine();
    engine.compile(p, "m");
    expect(engine.value(engine.netAt("ram", "q", "out"), 4)).toEqual({ v: 0, u: 0 });
    engine.setInput("clock", 1);
    expect(engine.value(engine.netAt("ram", "q", "out"), 4)).toEqual({ v: 0, u: 15 });
  });

  it("applies asynchronous clear after a recompile without inventing an edge", () => {
    const p = project([part("clock", "switch"), part("data", "const", { bits: 4, value: 9 }), part("clear", "const", { bits: 1, value: 1 }), part("reg", "reg", { bits: 4 })], [
      ["clock", "o", "reg", "clk"], ["data", "o", "reg", "d"],
    ]);
    const engine = new Engine();
    engine.compile(p, "m");
    engine.setInput("clock", 1);
    expect(engine.value(engine.netAt("reg", "q", "out"), 4)).toEqual({ v: 9, u: 0 });
    const changed = structuredClone(p);
    changed.circuits.m!.wires.push({ id: "clear", from: { part: "clear", pin: "o" }, to: { part: "reg", pin: "clr" } });
    engine.compile(changed, "m");
    expect(engine.value(engine.netAt("reg", "q", "out"), 4)).toEqual({ v: 0, u: 0 });
  });
});
