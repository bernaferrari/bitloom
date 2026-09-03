import { describe, expect, it } from "vitest";
import { explainFactoryFailure } from "./factoryCausalExplanation";

const base = {
  acceptedTransactions: [{ causalId: "req-0", channelId: "lane-a", data: 1, acceptedAtPs: 20 }],
  accepted: 1,
  completed: 0,
  throughputPerNs: 0.01,
  meanLatencyPs: null,
  offered: 1,
  backpressured: 0,
  backpressureRatio: 0,
  backpressuredOffers: [],
};

describe("factory causal explanation", () => {
  it("returns deterministic no-data evidence", () => {
    expect(explainFactoryFailure({ targetAccepted: 2, metrics: null })).toEqual({
      status: "no-data",
      steps: [{ kind: "goal", code: "no-data", label: "Workload goal has no transaction data" }],
    });
  });

  it("chains contention to accepted work and a canvas node", () => {
    const result = explainFactoryFailure({
      targetAccepted: 2,
      metrics: base,
      bottleneck: { nodeId: "mux-1", label: "MUX 1", reason: "contention", itemsPerNs: 0.1 },
    });
    expect(result?.steps).toEqual([
      { kind: "goal", code: "missed-goal", label: "Missed workload goal: 1/2 accepted", accepted: 1, target: 2 },
      { kind: "evidence", code: "accepted", label: "1 transactions accepted" },
      { kind: "work", code: "accepted", label: "Accepted work on lane-a", causalId: "req-0", channelId: "lane-a", eventAtPs: 20 },
      { kind: "navigation", code: "inspect", label: "Inspect MUX 1", nodeId: "mux-1" },
    ]);
  });

  it("keeps backpressure causal IDs and event time", () => {
    const result = explainFactoryFailure({
      targetAccepted: 2,
      metrics: { ...base, backpressured: 1, offered: 2, backpressuredOffers: [{ causalId: "req-1", channelId: "lane-b", data: 0, offeredAtPs: 40 }] },
    });
    expect(result?.steps[1]).toEqual({ kind: "evidence", code: "backpressure", label: "Backpressured offer on lane-b", causalId: "req-1", channelId: "lane-b", eventAtPs: 40 });
  });

  it("does not explain a workload that met its target", () => {
    expect(explainFactoryFailure({ targetAccepted: 1, metrics: base })).toBeNull();
  });
});
