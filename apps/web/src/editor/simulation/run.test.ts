import { describe, expect, it, vi } from "vitest";
import type { PackedStudioIssueCode } from "./packedStudioNetlist";
import { runStudioSimulation, type StudioSimulationRunPorts } from "./run";
import type { PackedSimulationExecution, ScalarSimulationExecution } from "./controller";

function basePorts(
  execution: PackedSimulationExecution | ScalarSimulationExecution | null,
): StudioSimulationRunPorts {
  return {
    controller: { run: vi.fn(async () => execution) },
    request: {} as StudioSimulationRunPorts["request"],
    updateErcDiagnostics: vi.fn(),
    presentation: {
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
    },
    feedbackStatus: () => "feedback",
    breakpointStatus: "breakpoint",
    onUnsupported: vi.fn<(code: PackedStudioIssueCode, detail: string) => void>(),
    onPackedPresented: vi.fn(),
    onScalarPresented: vi.fn(),
  };
}

describe("runStudioSimulation", () => {
  it("does nothing when a stale run is discarded", async () => {
    const ports = basePorts(null);
    expect(await runStudioSimulation(ports)).toBeNull();
    expect(ports.updateErcDiagnostics).not.toHaveBeenCalled();
  });

  it("routes unsupported packed executions to the visible capability message", async () => {
    const execution = {
      kind: "unsupported-packed",
      erc: { components: [], wires: [], legacyAmbiguousWireIds: [] },
      code: "unsupported-packed-component",
      detail: "RAM is outside the packed profile",
    } as unknown as PackedSimulationExecution;
    const ports = basePorts(execution);
    await runStudioSimulation(ports);
    expect(ports.onUnsupported).toHaveBeenCalledWith(
      "unsupported-packed-component",
      "RAM is outside the packed profile",
    );
    expect(ports.presentation.setSimRunning).not.toHaveBeenCalled();
  });

  it("returns scalar executions after applying the shared presentation adapter", async () => {
    const execution = {
      kind: "scalar",
      erc: { components: [], wires: [], legacyAmbiguousWireIds: [] },
      session: { diagnostic: () => ({ backend: "js", limitations: [], reason: "test" }) },
      result: { values: {}, deltas: 0, oscillation: false },
      presentation: {
        values: {},
        wireFlow: {},
        timePs: 0,
        waveTime: 0,
        waveSamples: [{ t: 0, values: {} }],
        signal: { nodeByCompPin: {}, signalNames: {} },
        breakpoint: { armed: false, hit: false, previous: {} },
        stats: { total: 0, ones: 0, zeros: 0, unknown: 0, floating: 0 },
        assertions: [],
      },
      feedback: { kind: "none" },
      netlist: {},
    } as unknown as ScalarSimulationExecution;
    const ports = basePorts(execution);
    expect(await runStudioSimulation(ports)).toBe(execution);
    expect(ports.onScalarPresented).toHaveBeenCalledWith(execution);
    expect(ports.presentation.setSimulationDiagnostic).toHaveBeenCalled();
    expect(ports.presentation.setSimRunning).toHaveBeenCalledWith(true);
  });

  it("returns packed executions after applying the shared presentation adapter", async () => {
    const execution = {
      kind: "packed",
      erc: { components: [], wires: [], junctions: [], nets: [], legacyAmbiguousWireIds: [] },
      session: { diagnostic: () => ({ backend: "js", limitations: ["explain"] }) },
      result: { values: {}, deltas: 0, oscillation: false },
      presentation: {
        values: {},
        valueStrings: {},
        timePs: 0,
        waveTime: 0,
        waveSamples: [{ t: 0, values: {} }],
        signal: { nodeByCompPin: {}, signalNames: {} },
        breakpoint: { armed: false, hit: false, previous: {} },
        stats: { nodeCount: 0, high: 0, low: 0, unknown: 0, floating: 0 },
      },
    } as unknown as PackedSimulationExecution;
    const ports = basePorts(execution);

    expect(await runStudioSimulation(ports)).toBe(execution);
    expect(ports.onPackedPresented).toHaveBeenCalledWith(execution);
    expect(ports.presentation.setSimulationDiagnostic).toHaveBeenCalled();
    expect(ports.presentation.setSimRunning).toHaveBeenCalledWith(true);
  });
});
