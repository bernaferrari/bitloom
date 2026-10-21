import { describe, expect, it } from "vitest";
import { Engine } from "../sim/engine";
import { emptyProject } from "../state/editor";
import { appendDemoTicks, applyDemoStep, demoFitsEngine, demoInputs, readCircuitDemo, resetDemo, type CircuitDemo } from "./circuitDemo";

function fixture() {
  const project = emptyProject();
  project.circuits[project.main]!.parts = [
    { id: "data", kind: "switch", x: 0, y: 0, rot: 0, props: {} },
    { id: "clock", kind: "clock", x: 0, y: 6, rot: 0, props: {} },
    { id: "memory", kind: "dff", x: 10, y: 0, rot: 0, props: {} },
    { id: "light", kind: "led", x: 20, y: 0, rot: 0, props: {} },
  ];
  project.circuits[project.main]!.wires = [
    { id: "d", from: { part: "data", pin: "o" }, to: { part: "memory", pin: "d" } },
    { id: "c", from: { part: "clock", pin: "o" }, to: { part: "memory", pin: "clk" } },
    { id: "q", from: { part: "memory", pin: "q" }, to: { part: "light", pin: "i" } },
  ];
  const engine = new Engine(); engine.compile(project, project.main);
  return engine;
}

describe("bounded playable circuit demonstrations", () => {
  const demo: CircuitDemo = { version: 1, view: "3d", initial: { data: 0 }, steps: [
    { type: "input", key: "data", value: 1 }, { type: "ticks", count: 1 },
    { type: "input", key: "data", value: 0 }, { type: "ticks", count: 2 },
  ] };
  it("replays actual sequential behavior reproducibly after unrelated earlier machine state", () => {
    const engine = fixture();
    expect(demoFitsEngine(engine, demo)).toBe(true);
    const run = () => {
      resetDemo(engine, demo.initial);
      return demo.steps.map((step) => { applyDemoStep(engine, step); return { ...engine.value(engine.netAt("light", "i", "in"), 1), ticks: engine.ticks }; });
    };
    const first = run();
    expect(first.map((state) => state.v)).toEqual([0, 1, 1, 0]);
    engine.setInput("data", 1); engine.tick(); engine.tick();
    expect(run()).toEqual(first);
    expect(demoInputs(engine)).toEqual({ data: 0 });
  });
  it("preserves input/clock ordering when compressing consecutive clock edges", () => {
    expect(appendDemoTicks(appendDemoTicks([{ type: "input", key: "data", value: 1 }], 2), 3)).toEqual([{ type: "input", key: "data", value: 1 }, { type: "ticks", count: 5 }]);
  });
  it("rejects excessive, malformed or unknown input playback before it reaches the engine", () => {
    expect(readCircuitDemo(demo)).toEqual(demo);
    expect(readCircuitDemo({ ...demo, steps: [{ type: "ticks", count: 513 }] })).toBeNull();
    expect(readCircuitDemo({ ...demo, steps: [{ type: "ticks", count: Infinity }] })).toBeNull();
    expect(readCircuitDemo({ ...demo, steps: [{ type: "input", key: "other", value: 1 }] })).toBeNull();
    expect(readCircuitDemo({ ...demo, initial: { data: -1 } })).toBeNull();
    expect(readCircuitDemo({ ...demo, steps: Array.from({ length: 129 }, () => demo.steps[0]) })).toBeNull();
    expect(demoFitsEngine(fixture(), { ...demo, initial: { removed: 0 } })).toBe(false);
  });
  it("rejects hostile non-string input keys without coercing them", () => {
    const hostile = { ...demo, steps: [{ type: "input", key: { length: 1, toString: null }, value: 1 }] };
    expect(() => readCircuitDemo(hostile)).not.toThrow();
    expect(readCircuitDemo(hostile)).toBeNull();
  });
  it("rejects out-of-width inputs and held initial buttons that reset cannot reproduce", () => {
    expect(demoFitsEngine(fixture(), { ...demo, initial: { data: 2 } })).toBe(false);
    expect(demoFitsEngine(fixture(), { ...demo, steps: [{ type: "input", key: "data", value: 2 }] })).toBe(false);
    const project = emptyProject(); project.circuits[project.main]!.parts = [{ id: "button", kind: "button", x: 0, y: 0, rot: 0, props: {} }];
    const engine = new Engine(); engine.compile(project, project.main);
    expect(demoFitsEngine(engine, { ...demo, initial: { button: 1 }, steps: [{ type: "input", key: "button", value: 0 }] })).toBe(false);
    expect(demoFitsEngine(engine, { ...demo, initial: { button: 0 }, steps: [{ type: "input", key: "button", value: 1 }] })).toBe(true);
  });
  it("normalizes accepted steps to documented fields and discards arbitrary metadata", () => {
    expect(readCircuitDemo({ ...demo, steps: [
      { type: "input", key: "data", value: 1, count: 999, metadata: { arbitrary: true } },
      { type: "ticks", count: 2, key: "ignored", value: 99, metadata: "ignored" },
    ] })?.steps).toEqual([{ type: "input", key: "data", value: 1 }, { type: "ticks", count: 2 }]);
  });
});
