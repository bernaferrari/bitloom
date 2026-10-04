import { describe, expect, it, vi } from "vitest";
import { t } from "../../lib/i18n";
import type { ThroughputSnapshot } from "../../lib/throughput";
import type { PackedSimulationExecution, ScalarSimulationExecution } from "./controller";
import {
  applyPresentedSimulation,
  nextThroughputTrace,
  packedIssueStatusKey,
  presentedValueStrings,
  scalarFeedbackStatus,
  simulationOutcomeCopy,
  simulationTransitionCount,
  simulationWorkUnits,
} from "./runSync";

const translate = t;

describe("editor simulation sync helpers", () => {
  it("maps packed capability failures to visible status keys", () => {
    expect(packedIssueStatusKey("mixed-simulation-models")).toBe("status.packedMixed");
    expect(packedIssueStatusKey("unsupported-packed-component")).toBe("status.packedUnsupported");
    expect(packedIssueStatusKey("invalid-wire-endpoint")).toBe("status.packedEndpoint");
    expect(packedIssueStatusKey("wire-width-mismatch")).toBe("status.packedWidth");
    expect(packedIssueStatusKey("net-width-mismatch")).toBe("status.packedWidth");
  });

  it("renders scalar feedback from the executed assertion kind", () => {
    expect(scalarFeedbackStatus({ kind: "assertion-failed", failed: 3 }, translate, "en")).toBe(
      t("status.assertFail", "en").replace("{n}", "3"),
    );
    expect(scalarFeedbackStatus({ kind: "assertions-ok" }, translate, "en")).toBe(
      t("status.assertAllOk", "en"),
    );
    expect(scalarFeedbackStatus({ kind: "four-state" }, translate, "en")).toBe(
      t("status.fourStateTip", "en"),
    );
    expect(scalarFeedbackStatus({ kind: "live" }, translate, "en")).toBe("");
  });

  it("reports oscillation before X/Z unsettled copy", () => {
    expect(
      simulationOutcomeCopy({
        oscillation: true,
        workUnits: 4,
        unknown: 2,
        floating: 1,
        collapse: false,
        locale: "en",
        translate,
      }),
    ).toEqual({
      note: t("status.oscillationDeltas", "en").replace("{n}", "4"),
      status: t("status.oscillation", "en"),
      oscillation: true,
    });
  });

  it("keeps collapse from overwriting a live X/Z tip", () => {
    expect(
      simulationOutcomeCopy({
        oscillation: false,
        workUnits: 2,
        unknown: 1,
        floating: 0,
        collapse: true,
        locale: "en",
        translate,
      }).status,
    ).toBeNull();
  });

  it("advances throughput only from the executed timed delta", () => {
    expect(
      nextThroughputTrace(
        { previousTimePs: 100, executedCycles: 1, simulatedTimePs: 50, toggles: 3 },
        { timePs: 140, transitionCount: 2, timed: true },
      ),
    ).toEqual({
      previousTimePs: 140,
      executedCycles: 2,
      simulatedTimePs: 90,
      toggles: 5,
    });
    expect(
      nextThroughputTrace(
        { previousTimePs: 100, executedCycles: 1, simulatedTimePs: 50, toggles: 3 },
        { timePs: 140, transitionCount: 2, timed: false },
      ).simulatedTimePs,
    ).toBe(50);
  });
});

describe("applyPresentedSimulation", () => {
  it("pulses, tracks, and records oscillation from a settled scalar result", () => {
    const execution = {
      kind: "scalar",
      result: { values: { a: "1", b: "X" }, deltas: 3, oscillation: true, changed: ["a"] },
      presentation: {
        values: { a: "1", b: "X" },
        stats: { total: 2, ones: 1, zeros: 0, unknown: 1, floating: 0 },
        timePs: 20,
      },
    } as unknown as ScalarSimulationExecution;
    const notes: string[] = [];
    const statuses: string[] = [];
    const tracks: unknown[] = [];
    applyPresentedSimulation(execution, {
      pulseSpeaker: vi.fn(),
      track: (event) => tracks.push(event),
      setSimNote: (note) => notes.push(note),
      setStatus: (status) => statuses.push(status),
      collapse: false,
      locale: "en",
      translate,
      onOscillation: vi.fn(),
      onMissionFeedback: vi.fn(),
      refresh: vi.fn(),
      throughput: { previousTimePs: 0, executedCycles: 0, simulatedTimePs: 0, toggles: 0 },
      setThroughput: vi.fn(),
      commitThroughput: vi.fn(),
      gateCount: 2,
      wireCount: 1,
      timed: false,
    });
    expect(presentedValueStrings(execution)).toEqual({ a: "1", b: "X" });
    expect(simulationWorkUnits(execution)).toBe(3);
    expect(simulationTransitionCount(execution)).toBe(1);
    expect(notes[0]).toBe(t("status.oscillationDeltas", "en").replace("{n}", "3"));
    expect(statuses[0]).toBe(t("status.oscillation", "en"));
    expect(tracks).toEqual([{ type: "sim_run", deltas: 3, nodes: 2, oscillation: true }]);
  });

  it("uses packed value strings rather than raw packed values", () => {
    const execution = {
      kind: "packed",
      result: { values: {}, events: 1, oscillation: false },
      presentation: {
        valueStrings: { q: "1" },
        values: {},
        stats: { nodeCount: 1, high: 1, low: 0, unknown: 0, floating: 0 },
        timePs: 0,
      },
    } as unknown as PackedSimulationExecution;
    expect(presentedValueStrings(execution)).toEqual({ q: "1" });
    expect(simulationWorkUnits(execution)).toBe(1);
  });
});

describe("applyPresentedSimulation liveBottleneck", () => {
  const netlist = {
    nodes: ["a", "y"],
    gates: [
      { id: "in", kind: "INPUT", inputs: [], output: "a", drive: "0" },
      { id: "not1", kind: "NOT", inputs: ["a"], output: "y" },
      { id: "lamp", kind: "OUTPUT", inputs: ["y"], output: "y" },
    ],
  };

  function scalarExecution(transitions: { timePs: number; node: string; value: "0" | "1" }[]) {
    return {
      kind: "scalar",
      result: {
        values: { y: "1" },
        deltas: 2,
        oscillation: false,
        changed: ["y"],
        transitions,
      },
      presentation: {
        values: { y: "1" },
        stats: { total: 1, ones: 1, zeros: 0, unknown: 0, floating: 0 },
        timePs: transitions.at(-1)?.timePs ?? 0,
      },
    } as unknown as ScalarSimulationExecution;
  }

  function ports(liveBottleneck?: unknown, workloadSlice?: "legacy" | "display-foundry") {
    const snapshots: ThroughputSnapshot[] = [];
    applyPresentedSimulation(
      scalarExecution([
        { timePs: 0, node: "a", value: "1" },
        { timePs: 80, node: "y", value: "1" },
      ]),
      {
        pulseSpeaker: vi.fn(),
        track: vi.fn(),
        setSimNote: vi.fn(),
        setStatus: vi.fn(),
        collapse: false,
        locale: "en",
        translate,
        onOscillation: vi.fn(),
        onMissionFeedback: vi.fn(),
        refresh: vi.fn(),
        throughput: { previousTimePs: 0, executedCycles: 0, simulatedTimePs: 0, toggles: 0 },
        setThroughput: (snapshot) => snapshots.push(snapshot),
        commitThroughput: vi.fn(),
        gateCount: 3,
        wireCount: 0,
        timed: true,
        ...(liveBottleneck ? { liveBottleneck } : {}),
        ...(workloadSlice ? { workloadSlice } : {}),
      },
    );
    return snapshots;
  }

  it("attaches a topology-derived diagnosis when the netlist is supplied", () => {
    const [snapshot] = ports({ netlist, packedFlat: null });
    expect(snapshot?.bottleneck).toMatchObject({ reason: "critical-path", nodeId: "not1" });
    expect(snapshot?.transactions).toBeUndefined();
  });

  it("emits transactions only for the explicitly enabled Display workload", () => {
    const [snapshot] = ports({ netlist, packedFlat: null }, "display-foundry");
    expect(snapshot?.transactions).toMatchObject({ accepted: 1, offered: 1 });
    expect(snapshot?.transactions?.acceptedTransactions[0]?.causalId).toContain(
      "in:frame:1:pixel:0:y",
    );
  });

  it("keeps changed-only untimed executions unmeasured", () => {
    const execution = scalarExecution([]) as unknown as {
      result: { changed: string[]; values: Record<string, "0" | "1">; transitions?: undefined };
    };
    execution.result = { changed: ["y"], values: { y: "0" } };
    const snapshots: ThroughputSnapshot[] = [];
    applyPresentedSimulation(execution as never, {
      pulseSpeaker: vi.fn(),
      track: vi.fn(),
      setSimNote: vi.fn(),
      setStatus: vi.fn(),
      collapse: false,
      locale: "en",
      translate,
      onOscillation: vi.fn(),
      onMissionFeedback: vi.fn(),
      refresh: vi.fn(),
      throughput: { previousTimePs: 0, executedCycles: 0, simulatedTimePs: 0, toggles: 0 },
      setThroughput: (snapshot) => snapshots.push(snapshot),
      commitThroughput: vi.fn(),
      gateCount: 3,
      wireCount: 0,
      timed: false,
      liveBottleneck: { netlist, packedFlat: null },
      workloadSlice: "display-foundry",
    });
    expect(snapshots[0]?.transactions).toBeUndefined();
  });

  it("omits the bottleneck without topology context or an untimed trace", () => {
    expect(ports()[0]?.bottleneck).toBeUndefined();
  });

  it("keeps an empty timed trace unmeasured", () => {
    const snapshots: ThroughputSnapshot[] = [];
    applyPresentedSimulation(scalarExecution([]), {
      pulseSpeaker: vi.fn(),
      track: vi.fn(),
      setSimNote: vi.fn(),
      setStatus: vi.fn(),
      collapse: false,
      locale: "en",
      translate,
      onOscillation: vi.fn(),
      onMissionFeedback: vi.fn(),
      refresh: vi.fn(),
      throughput: { previousTimePs: 0, executedCycles: 0, simulatedTimePs: 0, toggles: 0 },
      setThroughput: (snapshot) => snapshots.push(snapshot),
      commitThroughput: vi.fn(),
      gateCount: 3,
      wireCount: 0,
      timed: false,
      liveBottleneck: { netlist, packedFlat: null },
      workloadSlice: "display-foundry",
      workloadTransactionTarget: 8,
    });
    expect(snapshots[0]?.transactions).toBeUndefined();
  });

  it("retains prior native transaction evidence when a later run has no time advance", () => {
    const snapshots: ThroughputSnapshot[] = [];
    const onWorkloadTransactions = vi.fn();
    const prior = {
      acceptedTransactions: [{ causalId: "prior", channelId: "y", data: 1, acceptedAtPs: 10 }],
      accepted: 1,
      completed: 1,
      throughputPerNs: 1,
      meanLatencyPs: 10,
      offered: 1,
      backpressured: 0,
      backpressureRatio: 0,
      backpressuredOffers: [],
    };
    applyPresentedSimulation(scalarExecution([]), {
      pulseSpeaker: vi.fn(),
      track: vi.fn(),
      setSimNote: vi.fn(),
      setStatus: vi.fn(),
      collapse: false,
      locale: "en",
      translate,
      onOscillation: vi.fn(),
      onMissionFeedback: vi.fn(),
      refresh: vi.fn(),
      throughput: { previousTimePs: 80, executedCycles: 1, simulatedTimePs: 80, toggles: 1 },
      previousSnapshot: {
        cps: 1,
        activity: 0,
        gateCount: 1,
        executedCycles: 1,
        basis: "simulated-time",
        demandEligible: true,
        transactions: prior,
      },
      setThroughput: (snapshot) => snapshots.push(snapshot),
      commitThroughput: vi.fn(),
      gateCount: 3,
      wireCount: 0,
      timed: true,
      liveBottleneck: { netlist, packedFlat: null },
      workloadSlice: "display-foundry",
      onWorkloadTransactions,
    });
    expect(snapshots[0]?.transactions).toBe(prior);
    expect(onWorkloadTransactions).not.toHaveBeenCalled();
  });

  it("replaces old workload evidence after editing resets the simulator timeline", () => {
    const snapshots: ThroughputSnapshot[] = [];
    const execution = {
      ...scalarExecution([{ timePs: 80, node: "y", value: "1" }]),
      session: { key: "edited-circuit" },
    } as unknown as ScalarSimulationExecution;
    applyPresentedSimulation(execution, {
      pulseSpeaker: vi.fn(),
      track: vi.fn(),
      setSimNote: vi.fn(),
      setStatus: vi.fn(),
      collapse: false,
      locale: "en",
      translate,
      onOscillation: vi.fn(),
      onMissionFeedback: vi.fn(),
      refresh: vi.fn(),
      throughput: { previousTimePs: 80, executedCycles: 1, simulatedTimePs: 80, toggles: 1 },
      previousSnapshot: {
        cps: 1,
        activity: 0,
        gateCount: 1,
        executedCycles: 1,
        basis: "simulated-time",
        demandEligible: true,
        transactions: {
          accepted: 0,
          offered: 1,
          completed: 0,
          throughputPerNs: 0,
          meanLatencyPs: null,
          backpressured: 1,
          backpressureRatio: 1,
          acceptedTransactions: [],
          backpressuredOffers: [],
        },
      },
      setThroughput: (snapshot) => snapshots.push(snapshot),
      commitThroughput: vi.fn(),
      gateCount: 3,
      wireCount: 0,
      timed: true,
      liveBottleneck: { netlist, packedFlat: null },
      workloadSlice: "display-foundry",
    });
    expect(snapshots[0]?.transactions?.accepted).toBe(1);
  });
});
