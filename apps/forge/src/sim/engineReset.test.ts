import { describe, expect, it } from "vitest";
import type { Part, Project, Wire } from "../model/types";
import { Engine } from "./engine";

const part = (id: string, kind: string, props: Part["props"] = {}): Part => ({ id, kind, props, x: 0, y: 0, rot: 0 });
const wire = (from: string, to: string, pin: string): Wire => ({ id: `${from}_${to}_${pin}`, from: { part: from, pin: "o" }, to: { part: to, pin } });
function engineFor(parts: Part[], wires: Wire[]) {
  const project: Project = { id: "reset", name: "Reset sources", main: "main", updatedAt: 1, circuits: { main: { id: "main", name: "Main", parts, wires, notes: [] } } };
  const engine = new Engine();
  engine.compile(project, project.main);
  return engine;
}
const at = (engine: Engine, id: string, pin: string, dir: "in" | "out", width = 1) => engine.value(engine.netAt(id, pin, dir), width);

describe("reset held input sources", () => {
  it("redrives held low/high switches and bus inputs without turning undriven pins into zero", () => {
    const engine = engineFor([part("A", "switch"), part("B", "switch"), part("N", "number", { bits: 8 }), part("G", "nand"), part("F", "not"), part("Y", "probe", { bits: 8 })], [wire("A", "G", "i0"), wire("B", "G", "i1"), wire("N", "Y", "i")]);
    engine.setInput("A", 0);
    engine.setInput("B", 1);
    engine.setInput("N", 0xa5);
    engine.reset();
    expect(at(engine, "A", "o", "out")).toEqual({ v: 0, u: 0 });
    expect(at(engine, "B", "o", "out")).toEqual({ v: 1, u: 0 });
    expect(at(engine, "G", "o", "out")).toEqual({ v: 1, u: 0 });
    expect(at(engine, "Y", "i", "in", 8)).toEqual({ v: 0xa5, u: 0 });
    expect(at(engine, "F", "i0", "in")).toEqual({ v: 0, u: 1 });
    expect(engine.getInput("A")).toBe(0);
    expect(engine.getInput("B")).toBe(1);
    expect(engine.getInput("N")).toBe(0xa5);
    expect(engine.ticks).toBe(0);
  });

  it("still clears a flip-flop while a held clock remains high, then captures only on a new edge", () => {
    const engine = engineFor([part("D", "switch"), part("CLK", "switch"), part("R", "dff")], [wire("D", "R", "d"), wire("CLK", "R", "clk")]);
    engine.setInput("D", 1);
    engine.setInput("CLK", 0);
    engine.setInput("CLK", 1);
    expect(at(engine, "R", "q", "out")).toEqual({ v: 1, u: 0 });
    engine.reset();
    expect(at(engine, "D", "o", "out")).toEqual({ v: 1, u: 0 });
    expect(at(engine, "CLK", "o", "out")).toEqual({ v: 1, u: 0 });
    expect(at(engine, "R", "q", "out")).toEqual({ v: 0, u: 0 });
    engine.setInput("CLK", 0);
    engine.setInput("CLK", 1);
    expect(at(engine, "R", "q", "out")).toEqual({ v: 1, u: 0 });
  });

  it("clears RAM contents without losing the held address, data or enable sources", () => {
    const engine = engineFor([part("A", "number", { bits: 2 }), part("D", "number", { bits: 4 }), part("WE", "switch"), part("CLK", "switch"), part("RAM", "ram", { addr: 2, bits: 4 })], [wire("A", "RAM", "a"), wire("D", "RAM", "d"), wire("WE", "RAM", "we"), wire("CLK", "RAM", "clk")]);
    engine.setInput("A", 1);
    engine.setInput("D", 9);
    engine.setInput("WE", 1);
    engine.setInput("CLK", 0);
    engine.setInput("CLK", 1);
    expect(at(engine, "RAM", "q", "out", 4)).toEqual({ v: 9, u: 0 });
    engine.reset();
    expect(at(engine, "RAM", "a", "in", 2)).toEqual({ v: 1, u: 0 });
    expect(at(engine, "RAM", "d", "in", 4)).toEqual({ v: 9, u: 0 });
    expect(at(engine, "RAM", "we", "in")).toEqual({ v: 1, u: 0 });
    expect(at(engine, "RAM", "q", "out", 4)).toEqual({ v: 0, u: 0 });
  });
});
