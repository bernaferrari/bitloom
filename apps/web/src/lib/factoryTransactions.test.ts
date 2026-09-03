import { describe, expect, it } from "vitest";
import { legacyFactoryEventsToTransactions, measureFactoryTransactions } from "./factoryTransactions";

describe("factory transaction measurements", () => {
  it("accepts only valid and ready beats at clock edges and preserves causal latency", () => {
    const result = measureFactoryTransactions([
      { atPs: 0, edge: 0, channelId: "lane", phase: "offer", data: 7, valid: true, ready: false, causalId: "r0" },
      { atPs: 10, edge: 1, channelId: "lane", phase: "offer", data: 7, valid: true, ready: true, causalId: "r0" },
      { atPs: 30, edge: 3, channelId: "sink", phase: "complete", data: 7, valid: true, ready: true, causalId: "r0" },
      { atPs: 20, edge: 2, channelId: "lane", phase: "offer", data: 8, valid: false, ready: true, causalId: "r1" },
    ]);
    expect(result.accepted).toBe(1);
    expect(result.completed).toBe(1);
    expect(result.acceptedTransactions[0]).toMatchObject({ causalId: "r0", acceptedAtPs: 10, latencyPs: 20 });
    expect(result.offered).toBe(2);
    expect(result.backpressured).toBe(1);
    expect(result.backpressureRatio).toBeCloseTo(1 / 2);
  });

  it("is deterministic and does not double-count duplicate causal rows", () => {
    const samples = [
      { atPs: 20, edge: 2, channelId: "lane", phase: "offer" as const, data: "b", valid: true, ready: true, causalId: "b" },
      { atPs: 10, edge: 1, channelId: "lane", phase: "offer" as const, data: "a", valid: true, ready: true, causalId: "a" },
      { atPs: 20, edge: 3, channelId: "lane", phase: "offer" as const, data: "b", valid: true, ready: true, causalId: "b" },
    ];
    expect(measureFactoryTransactions(samples)).toEqual(measureFactoryTransactions([...samples].reverse()));
    expect(measureFactoryTransactions(samples).accepted).toBe(2);
  });

  it("adapts legacy settled sink events without changing their meaning", () => {
    const samples = legacyFactoryEventsToTransactions([
      { atPs: 0, outputId: "out", value: "0" },
      { atPs: 40, outputId: "out", value: "1" },
      { atPs: 80, outputId: "out", value: "X" },
    ], "wide-stamp");
    const result = measureFactoryTransactions(samples);
    expect(result.accepted).toBe(2);
    expect(samples.map((sample) => sample.causalId)).toEqual(["wide-stamp:legacy:0", "wide-stamp:legacy:1"]);
  });

  it("normalizes untrusted identifiers and edge timestamps deterministically", () => {
    const [sample] = measureFactoryTransactions([
      { atPs: -20, edge: Number.NaN, channelId: "  ", phase: "offer", data: 1, valid: true, ready: true, causalId: "  " },
    ]).acceptedTransactions;
    expect(sample).toMatchObject({ acceptedAtPs: 0 });
    expect(sample?.channelId).toBe("unknown-channel");
    expect(sample?.causalId).toMatch(/^unknown-channel:edge:0:at:0:0$/);
  });
});
