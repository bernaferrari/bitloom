import { describe, expect, it } from "vitest";
import {
  presentPackedSimulation,
  presentScalarSimulation,
  scalarSimulationFeedback,
} from "./resultPresentation";

describe("simulation result presentation", () => {
  it("keeps packed bit strings, time, and breakpoint transitions aligned", () => {
    const result = presentPackedSimulation({
      build: {
        netlist: {} as never,
        flat: {} as never,
        ports: [],
        inputGateByComponent: {},
        componentByGate: {},
        nodeByComponentPin: { "input-1.y": "n0" },
        wireNodeById: {},
      },
      components: [{ id: "input-1", typeId: "C-BUS1-INPUT" }],
      result: {
        deltas: 1,
        oscillation: false,
        changed: ["n0"],
        values: { n0: { width: 2, bits: ["1", "X"] } },
        resolution: {},
        timePs: 200,
      },
      componentName: (component) => component.typeId,
      breakpoints: ["n0"],
      previousBreakValues: { n0: "0X" },
      previousWaveTime: 100,
      timed: true,
    });
    expect(result.valueStrings).toEqual({ n0: "1X" });
    expect(result.signal.signalNames.n0).toBe("C-BUS1-INPUT.y");
    expect(result.timePs).toBe(200);
    expect(result.waveTime).toBe(200);
    expect(result.waveSamples).toEqual([{ t: 200, values: { n0: "1X" } }]);
    expect(result.breakpoint.hit).toBe(true);
  });

  it("derives scalar assertions and four-state counts from the same step", () => {
    const result = presentScalarSimulation({
      netlist: {
        gates: [{ kind: "ASSERT", id: "assert-1", inputs: ["n0"], output: "n1" }],
        nets: [],
      } as never,
      components: [{ id: "assert-1", typeId: "C-ASSERT" }],
      result: {
        deltas: 2,
        changed: ["n0"],
        oscillation: false,
        values: { n0: "X", n1: "Z" },
      },
      componentName: (component) => component.typeId,
      pinName: (_component, pin) => pin,
      breakpoints: [],
      previousBreakValues: {},
      previousWaveTime: 4,
      timed: false,
    });
    expect(result.assertions).toEqual({ count: 1, failed: 1 });
    expect(result.stats).toMatchObject({ unknown: 1, floating: 1, deltas: 2 });
    expect(result.waveTime).toBe(5);
  });

  it("preserves ordered scalar transitions at their real picosecond timestamps", () => {
    const result = presentScalarSimulation({
      netlist: { nodes: ["a", "y"], gates: [] },
      components: [],
      result: {
        deltas: 3,
        changed: ["a", "y"],
        oscillation: false,
        timePs: 250,
        transitions: [
          { timePs: 100, gateId: "source", node: "a", value: "1" },
          { timePs: 200, gateId: "gate", node: "y", value: "0" },
          { timePs: 200, gateId: "gate", node: "y", value: "1" },
        ],
        values: { a: "1", y: "1", floating: "Z" },
      },
      componentName: () => "component",
      pinName: () => "pin",
      breakpoints: [],
      previousBreakValues: {},
      previousWaveTime: 0,
      timed: true,
    });

    expect(result.waveTime).toBe(250);
    expect(result.waveSamples).toEqual([
      { t: 100, values: { floating: "Z", a: "1" } },
      { t: 200, values: { floating: "Z", a: "1", y: "1" } },
      { t: 250, values: { a: "1", y: "1", floating: "Z" } },
    ]);
  });

  it("prioritizes assertion outcomes before four-state guidance", () => {
    expect(
      scalarSimulationFeedback({
        assertions: { count: 1, failed: 1 },
        values: { n0: "X" },
        oscillation: false,
      }),
    ).toEqual({ kind: "assertion-failed", failed: 1 });
    expect(
      scalarSimulationFeedback({
        assertions: { count: 0, failed: 0 },
        values: { n0: "X", n1: "Z" },
        oscillation: false,
      }),
    ).toEqual({ kind: "four-state", unknown: 1, floating: 1 });
  });
});
