import { describe, expect, it, vi } from "vitest";
import {
  applyPackedSimulationPresentation,
  applyScalarSimulationPresentation,
  type SimulationPresentationApplyPorts,
} from "./applyPresentation";

function ports(): SimulationPresentationApplyPorts {
  return {
    setSimulationDiagnostic: vi.fn(),
    setSimTimePs: vi.fn(),
    setWireFlow: vi.fn(),
    setSimValues: vi.fn(),
    setPackedSimValues: vi.fn(),
    setNodeByCompPin: vi.fn(),
    setSignalNames: vi.fn(),
    appendWaveSample: vi.fn(),
    setBreakArmed: vi.fn(),
    setSimStats: vi.fn(),
    setSimRunning: vi.fn(),
    setStatus: vi.fn(),
    onBreakpoint: vi.fn(),
    refresh: vi.fn(),
  };
}

describe("simulation result application", () => {
  it("applies packed presentation state and breakpoint pause", () => {
    const apply = ports();
    applyPackedSimulationPresentation(
      {
        diagnostic: { backend: "wasm", limitations: [] },
        breakpointStatus: "breakpoint",
        presentation: {
          values: { n: { width: 1, bits: ["1"] } },
          valueStrings: { n: "1" },
          signal: { nodeByCompPin: { "c.out": "n" }, signalNames: { n: "OUT" } },
          stats: { nodeCount: 1, high: 1, low: 0, unknown: 0, floating: 0 },
          timePs: 20,
          waveTime: 20,
          waveSamples: [{ t: 20, values: { n: "1" } }],
          breakpoint: { armed: true, hit: true, previous: { n: "0" } },
        },
      },
      apply,
    );
    expect(apply.setPackedSimValues).toHaveBeenCalledWith({ n: { width: 1, bits: ["1"] } });
    expect(apply.appendWaveSample).toHaveBeenCalledWith({ t: 20, values: { n: "1" } });
    expect(apply.onBreakpoint).toHaveBeenCalledOnce();
    expect(apply.setStatus).toHaveBeenCalledWith("breakpoint");
    expect(apply.refresh).toHaveBeenCalledOnce();
  });

  it("applies scalar state and keeps feedback status before breakpoint status", () => {
    const apply = ports();
    applyScalarSimulationPresentation(
      {
        diagnostic: { backend: "js", limitations: [], reason: "test" },
        feedback: { kind: "assertions-ok" },
        feedbackStatus: "all ok",
        breakpointStatus: "breakpoint",
        presentation: {
          values: { out: "1" },
          signal: { nodeByCompPin: { "c.out": "out" }, signalNames: { out: "OUT" } },
          assertions: { count: 1, failed: 0 },
          stats: { nodeCount: 1, high: 1, low: 0, unknown: 0, floating: 0 },
          wireFlow: { out: 0.5 },
          timePs: 5,
          waveTime: 1,
          waveSamples: [{ t: 1, values: { out: "1" } }],
          breakpoint: { armed: false, hit: false, previous: { out: "1" } },
        },
      },
      apply,
    );
    expect(apply.setSimValues).toHaveBeenCalledWith({ out: "1" });
    expect(apply.setWireFlow).toHaveBeenCalledWith({ out: 0.5 });
    expect(apply.setStatus).toHaveBeenCalledWith("all ok");
    expect(apply.onBreakpoint).not.toHaveBeenCalled();
  });
});
