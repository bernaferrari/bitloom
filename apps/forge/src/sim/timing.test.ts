import { describe, expect, it } from "vitest";
import type { Circuit, Part, Project, Wire } from "../model/types";
import { circuitTiming, formatHz, formatPs, lightDistance, ownDelayTau, pathTo, TAU_PS } from "./timing";

const part = (id: string, kind: string, props: Part["props"] = {}): Part => ({ id, kind, x: 0, y: 0, rot: 0, props });
const wire = (from: string, to: string, pin = "i0", out = "o"): Wire => ({ id: `${from}-${to}-${pin}`, from: { part: from, pin: out }, to: { part: to, pin } });
const project = (circuits: Record<string, Circuit>): Project => ({ id: "p", name: "p", main: "main", circuits, updatedAt: 0 });
const solo = (kind: string, fanout = 1, props: Part["props"] = {}) => ownDelayTau(part("g", kind, props), fanout, project({})).tau;

describe("realistic gate delays (logical effort)", () => {
  it("orders gates the way CMOS does: inverter, then NAND, NOR, AND/OR, XOR", () => {
    expect(solo("not")).toBeLessThan(solo("nand"));
    expect(solo("nand")).toBeLessThan(solo("nor"));
    expect(solo("nand")).toBeLessThan(solo("and"));
    expect(solo("nor")).toBeLessThan(solo("or"));
    expect(solo("or")).toBeLessThan(solo("xor"));
  });

  it("gets slower with more inputs and with more loads to drive", () => {
    expect(solo("nand", 1, { inputs: 4 })).toBeGreaterThan(solo("nand", 1, { inputs: 2 }));
    expect(solo("not", 4)).toBeGreaterThan(solo("not", 1));
    // A fan-out-of-4 inverter is 5τ: the classic yardstick.
    expect(solo("not", 4)).toBe(5);
  });

  it("treats inputs, outputs and wiring as free and memory as clock-to-output", () => {
    expect(solo("switch")).toBe(0);
    expect(solo("split")).toBe(0);
    expect(ownDelayTau(part("r", "reg"), 1, project({})).role).toBe("memory");
  });
});

describe("circuit timing", () => {
  const halfAdder: Circuit = {
    id: "main", name: "Half adder", notes: [],
    parts: [part("a", "switch"), part("b", "switch"), part("x", "xor"), part("n", "and"), part("s", "led"), part("c", "led")],
    wires: [wire("a", "x"), wire("b", "x", "i1"), wire("a", "n"), wire("b", "n", "i1"), wire("x", "s", "i"), wire("n", "c", "i")],
  };

  it("finds when each part is ready and which chain is slowest", () => {
    const t = circuitTiming(halfAdder, project({ main: halfAdder }));
    expect(t.parts.get("x")!.readyPs).toBeGreaterThan(t.parts.get("n")!.readyPs);
    expect(t.slowestPs).toBe(t.parts.get("s")!.readyPs);
    expect(t.path.at(-1)).toBe("s");
    expect(t.path).toContain("x");
    expect(pathTo(t.parts, "c")).toEqual(["a", "n", "c"]);
    expect(t.maxHz).toBeCloseTo(1e12 / t.periodPs);
  });

  it("gives a chip the delay of the slowest path inside it", () => {
    const inner: Circuit = { ...halfAdder, id: "ha" };
    const main: Circuit = { id: "main", name: "m", notes: [], parts: [part("chip", "chip", { circuit: "ha" })], wires: [] };
    const p = project({ main, ha: inner });
    expect(circuitTiming(main, p).parts.get("chip")!.ownPs).toBeCloseTo(circuitTiming(inner, p).slowestPs);
  });

  it("updates the parent estimate when only a nested chip definition changes", () => {
    const wrap = (id: string, child: string): Circuit => ({
      id, name: id, notes: [], parts: [part("chip", "chip", { circuit: child })], wires: [],
    });
    const main = wrap("main", "middle");
    const middle = wrap("middle", "leaf");
    const leaf = { ...halfAdder, id: "leaf" };
    const p = project({ main, middle, leaf });
    const before = circuitTiming(main, p).slowestPs;
    const edited = { ...leaf, parts: leaf.parts.map((g) => g.id === "x" ? part("x", "nand") : g) };
    const next = project({ main, middle, leaf: edited });
    const after = circuitTiming(main, next).slowestPs;
    expect(after).toBeLessThan(before);
    expect(after).toBe(circuitTiming(edited, next).slowestPs);
  });

  it("starts a new path at memory and survives loops", () => {
    const loop: Circuit = {
      id: "main", name: "loop", notes: [],
      parts: [part("r", "reg"), part("inv", "not")],
      wires: [wire("r", "inv", "i0", "q"), wire("inv", "r", "d")],
    };
    const t = circuitTiming(loop, project({ main: loop }));
    expect(t.parts.get("r")!.via).toBeNull();
    expect(t.parts.get("inv")!.readyPs).toBeGreaterThan(t.parts.get("r")!.readyPs);
    expect(t.periodPs).toBeGreaterThan(t.slowestPs);
  });
});

describe("formatting", () => {
  it("speaks in the units people expect", () => {
    expect(formatPs(5 * TAU_PS)).toBe("15 ps");
    expect(formatPs(1500)).toBe("1.50 ns");
    expect(formatHz(3.2e9)).toBe("3.2 GHz");
    expect(formatHz(850e6)).toBe("850 MHz");
    expect(lightDistance(15)).toBe("4.5 mm");
  });
});
