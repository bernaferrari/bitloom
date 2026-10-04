import { describe, expect, it } from "vitest";
import type { Logic, Netlist } from "@signal-foundry/simulator-js";
import {
  appendWaveSample,
  buildPackedSignalPresentation,
  buildSignalPresentation,
  evaluateAssertions,
  summarizeSimulation,
  summarizePackedSimulation,
  timedWireFlow,
  updateBreakpoints,
  waveSamplesToVcd,
} from "./session";

describe("simulation session kernel", () => {
  it("maps every hex display input to the renderer's actual pin name", () => {
    const netlist: Netlist = { nodes: ["n3", "n2", "n1", "n0"], gates: [
      { id: "display", kind: "HEXDIG", inputs: ["n3", "n2", "n1", "n0"], output: "n3" },
    ] };
    expect(buildSignalPresentation(netlist, [{ id: "display" }], (c) => c.id, (c, pin) => `${c.id}.${pin}`).nodeByCompPin)
      .toEqual({ "display.d3": "n3", "display.d2": "n2", "display.d1": "n1", "display.d0": "n0" });
  });
  it("summarizes four-state values and timed flow", () => {
    const values: Record<string, Logic> = { hi: "1", low: "0", unknown: "X", floating: "Z" };
    expect(summarizeSimulation(values, { deltas: 3, oscillation: false })).toEqual({
      high: 1,
      low: 1,
      unknown: 1,
      floating: 1,
      nodeCount: 4,
      deltas: 3,
      oscillation: false,
    });
    expect(timedWireFlow(values, true, 200)).toEqual({ hi: 0.25 });
    expect(timedWireFlow(values, false, 200)).toEqual({});
  });

  it("retains an immutable bounded waveform", () => {
    const first = { t: 1, values: { n: "0" as Logic } };
    const second = appendWaveSample([first], { t: 2, values: { n: "1" } }, 1);
    expect(second).toEqual([{ t: 2, values: { n: "1" } }]);
    expect(first.values.n).toBe("0");
  });

  it("carries unchanged signals forward and coalesces same-time transitions", () => {
    const first = appendWaveSample([], { t: 10, values: { a: "0", b: "1" } });
    const second = appendWaveSample(first, { t: 20, values: { a: "1" } });
    const coalesced = appendWaveSample(second, { t: 20, values: { b: "0" } });
    expect(coalesced).toEqual([
      { t: 10, values: { a: "0", b: "1" } },
      { t: 20, values: { a: "1", b: "0" } },
    ]);
  });

  it("summarizes packed values per bit and exports standard VCD vectors", () => {
    expect(
      summarizePackedSimulation({
        bus: { width: 4, bits: ["1", "0", "X", "Z"] },
      }),
    ).toMatchObject({ nodeCount: 1, high: 1, low: 1, unknown: 1, floating: 1 });
    const vcd = waveSamplesToVcd(
      [
        { t: 0, values: { bus: "10XZ", ready: "0" } },
        { t: 5, values: { bus: "0110", ready: "1" } },
      ],
      { bus: "DATA[3:0]" },
    );
    expect(vcd).toContain("$var wire 4 ! DATA_3_0_ $end");
    expect(vcd).toContain("b10xz !");
    expect(vcd).toContain("#5");
    expect(vcd).toContain('1"');
  });

  it("maps packed component pins to stable display names", () => {
    expect(
      buildPackedSignalPresentation(
        { "input.y": "main.n0", "output.a": "main.n1" },
        [{ id: "input" }, { id: "output" }],
        (component) => component.id.toUpperCase(),
      ),
    ).toEqual({
      nodeByCompPin: { "input.y": "main.n0", "output.a": "main.n1" },
      signalNames: { "main.n0": "INPUT.y", "main.n1": "OUTPUT.a" },
    });
  });

  it("detects watched transitions and resets without breakpoints", () => {
    expect(updateBreakpoints(["n"], { n: "0" }, { n: "1" })).toEqual({
      armed: true,
      hit: true,
      previous: { n: "1" },
    });
    expect(updateBreakpoints([], { n: "1" }, { n: "0" })).toEqual({
      armed: false,
      hit: false,
      previous: {},
    });
  });

  it("maps component pins and evaluates assertion lamps", () => {
    const netlist: Netlist = {
      nodes: ["in", "out"],
      gates: [
        { id: "input", kind: "INPUT", inputs: [], output: "in" },
        { id: "invert", kind: "NOT", inputs: ["in"], output: "out" },
        { id: "assert", kind: "ASSERT", inputs: ["out"], output: "assert_out" },
      ],
    };
    const components = [
      { id: "input", typeId: "C-INPUT", label: "A" },
      { id: "invert", typeId: "C-NOT", label: "N" },
      { id: "assert", typeId: "C-ASSERT", label: "Check" },
    ];
    const presentation = buildSignalPresentation(
      netlist,
      components,
      (component) => component.label,
      (component, pin) => `${component.label}.${pin}`,
    );
    expect(presentation.nodeByCompPin).toMatchObject({
      "input.y": "in",
      "invert.a": "in",
      "invert.y": "out",
      "assert.a": "out",
    });
    expect(presentation.signalNames).toMatchObject({ in: "A", out: "N.y" });
    expect(
      evaluateAssertions(components, presentation.nodeByCompPin, { in: "0", out: "1" }),
    ).toEqual({
      count: 1,
      failed: 0,
    });
  });
});
