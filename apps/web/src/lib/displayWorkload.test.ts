import { describe, expect, it } from "vitest";
import { measureFactoryTransactions } from "./factoryTransactions";
import { displayFrameSamples } from "./displayWorkload";

describe("display frame workload", () => {
  it("offers every requested pixel and backpressures missing output lanes", () => {
    const metrics = measureFactoryTransactions(
      displayFrameSamples({
        frameId: "frame-1",
        targetPixels: 8,
        atPs: 120,
        sinks: [
          { outputId: "lamp-b", value: "0" },
          { outputId: "lamp-a", value: "1" },
          { outputId: "lamp-x", value: "X" },
        ],
      }),
    );
    expect(metrics).toMatchObject({ offered: 8, accepted: 2, backpressured: 6 });
    expect(metrics.acceptedTransactions.map((transaction) => transaction.data)).toEqual([
      { frameId: "frame-1", index: 0, x: 0, y: 0, value: "1" },
      { frameId: "frame-1", index: 1, x: 1, y: 0, value: "0" },
    ]);
    expect(metrics.acceptedTransactions[0]?.causalId).toContain("frame-1:pixel:0:lamp-a");
  });

  it("caps malformed frame sizes to the visible 8x8 workload", () => {
    expect(
      displayFrameSamples({ frameId: "large", targetPixels: 999, atPs: -1, sinks: [] }),
    ).toHaveLength(64);
  });

  it("schedules settled lanes before unknown surplus lanes", () => {
    const samples = displayFrameSamples({
      frameId: "frame-ready-first",
      targetPixels: 2,
      atPs: 12,
      sinks: [
        { outputId: "a-unknown", value: "X" },
        { outputId: "b-ready", value: "0" },
        { outputId: "c-ready", value: "1" },
      ],
    });

    expect(samples.map(({ ready }) => ready)).toEqual([true, true]);
  });
});
