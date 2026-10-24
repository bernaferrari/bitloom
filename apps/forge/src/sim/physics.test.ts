import { describe, expect, it } from "vitest";
import type { Circuit, Part, Project, Wire } from "../model/types";
import { Engine } from "./engine";
import { ClockEdges, HEAT_HALF_LIFE_MS, HeatMeter, clockedParts, conflicts, loosePlugs, PULSE_MS, pulseShape } from "./physics";

const part = (id: string, kind: string, x = 0, y = 0, label?: string): Part => ({ id, kind, x, y, rot: 0, props: {}, ...(label ? { label } : {}) });
const wire = (id: string, from: string, to: string, toPin = "i0", fromPin = "o"): Wire => ({ id, from: { part: from, pin: fromPin }, to: { part: to, pin: toPin } });
const project = (circuit: Circuit): Project => ({ id: "p", name: "p", main: circuit.id, circuits: { [circuit.id]: circuit }, updatedAt: 0 });
const run = (circuit: Circuit) => {
  const p = project(circuit);
  const engine = new Engine();
  engine.compile(p, circuit.id);
  return { p, engine };
};

describe("circuit physics", () => {
  it("warms a part each time its output flips and lets it cool by half per half-life", () => {
    const circuit: Circuit = { id: "m", name: "m", notes: [], parts: [part("a", "switch"), part("n", "not", 6)], wires: [wire("w", "a", "n")] };
    const { p, engine } = run(circuit);
    const meter = new HeatMeter();
    meter.observe(circuit, p, engine, 0);
    expect(meter.read(0).get("n")).toBeUndefined();
    engine.setInput("a", 1);
    meter.observe(circuit, p, engine, 10);
    const hot = meter.read(10).get("n")!;
    expect(hot).toBeGreaterThan(0);
    expect(meter.read(10 + HEAT_HALF_LIFE_MS).get("n")).toBeCloseTo(hot / 2);
    expect(meter.read(10 + HEAT_HALF_LIFE_MS * 10).get("n")).toBeUndefined();
  });

  it("reports one rising edge per clock cycle and rings clocks and memory together", () => {
    const circuit: Circuit = { id: "m", name: "m", notes: [], parts: [part("c", "clock"), part("r", "reg", 6), part("g", "and", 12), part("m", "rom", 18)], wires: [] };
    const { engine } = run(circuit);
    const edges = new ClockEdges(engine);
    engine.tick();
    expect(edges.rose(engine)).toBe(true);
    engine.tick();
    expect(edges.rose(engine)).toBe(false);
    expect(clockedParts(circuit).sort()).toEqual(["c", "r"]);
  });

  it("shows an unplugged cable only on inputs with no wire and no default", () => {
    const circuit: Circuit = { id: "m", name: "m", notes: [], parts: [part("a", "switch"), part("g", "and", 6)], wires: [wire("w", "a", "g")] };
    const plugs = loosePlugs(circuit, project(circuit));
    expect(plugs.map((spot) => `${spot.part}:${spot.pin}`)).toEqual(["g:i1"]);
    expect(plugs[0]!.dir).toEqual({ x: -1, y: 0 });
  });

  it("sparks only where two drivers of one signal disagree", () => {
    const circuit: Circuit = {
      id: "m", name: "m", notes: [],
      parts: [part("a", "switch"), part("b", "switch", 0, 6), part("s1", "tag-send", 6, 0, "bus"), part("s2", "tag-send", 6, 6, "bus")],
      wires: [wire("w1", "a", "s1", "i"), wire("w2", "b", "s2", "i")],
    };
    const { p, engine } = run(circuit);
    expect(conflicts(circuit, p, engine)).toEqual([]);
    engine.setInput("a", 1);
    expect(conflicts(circuit, p, engine).map((spot) => spot.part).sort()).toEqual(["s1", "s2"]);
  });
});

describe("clock ring shape", () => {
  it("rings fully at a slow clock and shorter, fainter at a fast one, so rings never stack", () => {
    expect(pulseShape(Infinity)).toEqual({ life: PULSE_MS, peak: 0.7 });
    const fast = pulseShape(1000 / 32);
    expect(fast.life).toBe(90);
    expect(fast.peak).toBeLessThan(0.35);
  });
});
