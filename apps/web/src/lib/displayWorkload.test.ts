import { describe, expect, it } from "vitest";
import { measureFactoryTransactions } from "./factoryTransactions";
import { displayFrameSamples } from "./displayWorkload";

describe("display frame workload", () => {
  it("offers every requested pixel and backpressures missing output lanes", () => {
    const metrics = measureFactoryTransactions(
      displayFrameSamples({
        frameId: "frame-1",
        targetPixels: 8,
        orderOpenPs: 0,
        sinks: [
          { outputId: "lamp-b", value: "0" },
          { outputId: "lamp-a", value: "1" },
          { outputId: "lamp-x", value: "X" },
        ],
        settleAtPs: 180,
      }),
    );
    expect(metrics).toMatchObject({ offered: 8, accepted: 2, completed: 2, backpressured: 6 });
    expect(metrics.acceptedTransactions.every((transaction) => (transaction.latencyPs ?? 0) > 0)).toBe(true);
    expect(metrics.acceptedTransactions.map((transaction) => transaction.data)).toEqual([
      { frameId: "frame-1", index: 0, x: 0, y: 0, value: "1" },
      { frameId: "frame-1", index: 1, x: 1, y: 0, value: "0" },
    ]);
    expect(metrics.acceptedTransactions[0]?.causalId).toContain("frame-1:pixel:0:lamp-a");
  });

  it("caps malformed frame sizes to the visible 8x8 workload", () => {
    expect(
      displayFrameSamples({
        frameId: "large",
        targetPixels: 999,
        orderOpenPs: 0,
        settleAtPs: 1,
        sinks: [],
      }),
    ).toHaveLength(64);
  });

  it("schedules settled lanes before unknown surplus lanes", () => {
    const samples = displayFrameSamples({
      frameId: "frame-ready-first",
      targetPixels: 2,
      orderOpenPs: 0,
      sinks: [
        { outputId: "a-unknown", value: "X" },
        { outputId: "b-ready", value: "0" },
        { outputId: "c-ready", value: "1" },
      ],
      settleAtPs: 12,
    });

    expect(samples.filter(({ phase }) => phase === "offer").map(({ ready }) => ready)).toEqual([true, true]);
  });

  it("remains unmeasured without a modeled settle horizon", () => {
    expect(
      measureFactoryTransactions(
        displayFrameSamples({ frameId: "untimed", targetPixels: 2, orderOpenPs: 0, sinks: [{ outputId: "out", value: "1" }] }),
      ).accepted,
    ).toBe(0);
  });

  it("cannot count one physical sink as more than one pixel", () => {
    const metrics = measureFactoryTransactions(
      displayFrameSamples({
        frameId: "duplicate-sink",
        targetPixels: 2,
        orderOpenPs: 0,
        settleAtPs: 20,
        sinks: [
          { outputId: "out", value: "1" },
          { outputId: "out", value: "1" },
        ],
      }),
    );
    expect(metrics).toMatchObject({ offered: 2, accepted: 1, backpressured: 1 });
  });

  it("accepts a lone sink transition after the modeled run start", () => {
    const metrics = measureFactoryTransactions(
      displayFrameSamples({
        frameId: "lone-sink",
        targetPixels: 1,
        orderOpenPs: 40,
        sinks: [{ outputId: "out", value: "1" }],
        settleAtPs: 100,
      }),
    );
    expect(metrics).toMatchObject({ offered: 1, accepted: 1, completed: 1 });
    expect(metrics.acceptedTransactions[0]?.latencyPs).toBe(60);
  });
});
