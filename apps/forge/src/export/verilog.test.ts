import { describe, expect, it } from "vitest";
import { exportVerilog, toVerilog } from "./verilog";
import type { Circuit, Part, Project, Wire } from "../model/types";

const part = (id: string, kind: string, label?: string, props: Part["props"] = {}): Part => ({ id, kind, label, props, x: 0, y: 0, rot: 0 });
const circuit = (id: string, name: string, parts: Part[], wires: Wire[] = []): Circuit => ({ id, name, parts, wires, notes: [] });
const project = (...circuits: Circuit[]): Project => ({ id: "p", name: "p", main: circuits[0]!.id, circuits: Object.fromEntries(circuits.map((c) => [c.id, c])), updatedAt: 0 });
const wire = (from: string, output: string, to: string, input: string): Wire => ({ id: `${from}.${output}-${to}.${input}`, from: { part: from, pin: output }, to: { part: to, pin: input } });

describe("Verilog export contract", () => {
  it("rejects unsupported components with an exact navigable location instead of undriven HDL", () => {
    const p = project(circuit("m", "picture", [part("screen", "screen", "Display")]));
    const result = exportVerilog(p, "m");
    expect(result.source).toBeNull();
    expect(result.diagnostics).toContainEqual(expect.objectContaining({ severity: "error", code: "unsupported-part", circuitId: "m", partId: "screen" }));
    expect(() => toVerilog(p, "m")).toThrow(/Display/);
  });

  it("rejects missing and recursive chips and a missing root without crashing", () => {
    const missing = project(circuit("m", "m", [part("chip", "chip", "Lost", { circuit: "gone" })]));
    expect(exportVerilog(missing, "m").diagnostics.some((d) => d.code === "missing-circuit")).toBe(true);
    expect(exportVerilog(missing, "gone").source).toBeNull();
    const recursive = project(circuit("m", "m", [part("chip", "chip", "Loop", { circuit: "m" })]));
    expect(exportVerilog(recursive, "m").diagnostics.some((d) => d.code === "recursive-chip")).toBe(true);
  });

  it("assigns distinct stable module names when names sanitize to the same identifier", () => {
    const a = circuit("a-b", "Same name", []);
    const b = circuit("a_b", "Same-name", []);
    const main = circuit("m", "module", [part("a", "chip", "one", { circuit: a.id }), part("b", "chip", "two", { circuit: b.id })]);
    const first = exportVerilog(project(main, a, b), "m");
    const second = exportVerilog(project(main, b, a), "m");
    expect(first.source).toBe(second.source);
    const modules = [...first.source!.matchAll(/^module (\w+)/gm)].map((m) => m[1]);
    expect(new Set(modules).size).toBe(3);
    expect(first.source).not.toContain("Synthesisable");
  });

  it("uses the same collision-safe port names in a definition and every chip instance", () => {
    const child = circuit("c", "logic", [part("a", "switch", "wire"), part("b", "switch", "wire"), part("out", "led", "wire")], [wire("a", "o", "out", "i")]);
    const p = project(circuit("m", "main", [part("c", "chip", "c", { circuit: "c" })]), child);
    const result = exportVerilog(p, "m");
    expect(result.source).toContain("input  wire n_wire");
    expect(result.source).toContain("input  wire n_wire_1");
    expect(result.source).toContain("output wire n_wire_2");
    expect(result.source).toContain(".n_wire(1'bx), .n_wire_1(1'bx), .n_wire_2(");
  });

  it("rejects implicit clocks inside chips and invalid wiring", () => {
    const p = project(circuit("m", "m", [part("c", "chip", "c", { circuit: "c" })]), circuit("c", "c", [part("clk", "clock")]));
    expect(exportVerilog(p, "m").diagnostics.some((d) => d.code === "nested-clock")).toBe(true);
    const badWire = project(circuit("m", "m", [part("a", "number", "A", { bits: 4 }), part("b", "led", "B")], [wire("a", "o", "b", "i")]));
    expect(exportVerilog(badWire, "m").diagnostics.some((d) => d.code === "invalid-wire")).toBe(true);
  });

  it("discloses storage initialization differences and reports actual component coverage", () => {
    const p = project(circuit("m", "m", [part("d", "dff")]));
    const result = exportVerilog(p, "m");
    expect(result.source).not.toBeNull();
    expect(result.diagnostics.some((d) => d.code === "storage-semantics" && d.severity === "warning")).toBe(true);
    expect(result.coverage).toEqual({ circuits: 1, components: 1, supportedComponents: 1 });
  });
});
