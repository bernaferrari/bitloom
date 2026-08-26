import { describe, expect, it } from "vitest";
import {
  compareFactoryArchitectures,
  contentionFactoryArchitectures,
  inverterFactoryArchitectures,
  measureFactoryThroughput,
} from "./factoryThroughput";

describe("factory throughput from simulation events", () => {
  it("prefers stamped parallel capacity over a deep series when both settle", () => {
    const [wide, deep] = inverterFactoryArchitectures();
    const comparison = compareFactoryArchitectures([wide, deep], {
      "wide-stamp": [
        { atPs: 0, outputId: "out-a", value: "0" },
        { atPs: 40, outputId: "out-a", value: "1" },
        { atPs: 40, outputId: "out-b", value: "1" },
        { atPs: 80, outputId: "out-a", value: "1" },
        { atPs: 80, outputId: "out-b", value: "1" },
      ],
      "deep-reuse": [
        { atPs: 0, outputId: "out", value: "0" },
        { atPs: 80, outputId: "out", value: "1" },
      ],
    });
    expect(comparison.winnerId).toBe("wide-stamp");
    const wideMeasure = comparison.measurements.find((row) => row.architectureId === "wide-stamp");
    const deepMeasure = comparison.measurements.find((row) => row.architectureId === "deep-reuse");
    expect(wideMeasure?.delivered).toBeGreaterThan(deepMeasure?.delivered ?? 0);
    expect(deepMeasure?.bottleneckReason).toBe("critical-path");
  });

  it("marks contention and recovers after a clean trace", () => {
    const architecture = inverterFactoryArchitectures()[1]!;
    const contended = measureFactoryThroughput(architecture, [
      { atPs: 0, outputId: "out", value: "X" },
      { atPs: 40, outputId: "out", value: "X" },
    ]);
    expect(contended.bottleneckReason).toBe("contention");
    expect(contended.delivered).toBe(0);

    const recovered = measureFactoryThroughput(architecture, [
      { atPs: 0, outputId: "out", value: "0" },
      { atPs: 80, outputId: "out", value: "1" },
    ]);
    expect(recovered.bottleneckReason).toBe("critical-path");
    expect(recovered.delivered).toBe(1);
  });

  it("round-trips a measurement snapshot for save/reload", () => {
    const architecture = inverterFactoryArchitectures()[0]!;
    const first = measureFactoryThroughput(architecture, [
      { atPs: 0, outputId: "out-a", value: "1" },
      { atPs: 40, outputId: "out-b", value: "1" },
    ]);
    const restored = JSON.parse(JSON.stringify(first)) as typeof first;
    expect(
      measureFactoryThroughput(architecture, [
        { atPs: 0, outputId: "out-a", value: "1" },
        { atPs: 40, outputId: "out-b", value: "1" },
      ]),
    ).toEqual(restored);
  });
});
// APPEND to end of apps/web/src/lib/factoryThroughput.test.ts
// (after the round-trip test, line 60 at snapshot #7328)

describe("contention tradeoff slice", () => {
  it("reroutes around a shared-node contention bottleneck and wins", () => {
    const [hub, rerouted] = contentionFactoryArchitectures();
    const comparison = compareFactoryArchitectures([hub, rerouted], {
      // Hub trace: drivers collide on the single shared sink — X until one
      // lane wins late, so few settled deliveries land inside the window.
      "contended-hub": [
        { atPs: 0, outputId: "out", value: "X" },
        { atPs: 50, outputId: "out", value: "X" },
        { atPs: 100, outputId: "out", value: "1" },
        { atPs: 200, outputId: "out", value: "X" },
        { atPs: 300, outputId: "out", value: "1" },
      ],
      // Rerouted trace: each lane owns a private arbiter + sink — every
      // transition settles clean, doubling delivered items.
      "rerouted-lanes": [
        { atPs: 0, outputId: "out-a", value: "1" },
        { atPs: 0, outputId: "out-b", value: "1" },
        { atPs: 100, outputId: "out-a", value: "0" },
        { atPs: 100, outputId: "out-b", value: "0" },
        { atPs: 200, outputId: "out-a", value: "1" },
        { atPs: 200, outputId: "out-b", value: "1" },
        { atPs: 300, outputId: "out-a", value: "0" },
        { atPs: 300, outputId: "out-b", value: "0" },
      ],
    });
    expect(comparison.winnerId).toBe("rerouted-lanes");
    const hubMeasure = comparison.measurements.find(
      (row) => row.architectureId === "contended-hub",
    );
    const rerouteMeasure = comparison.measurements.find(
      (row) => row.architectureId === "rerouted-lanes",
    );
    expect(hubMeasure?.bottleneckReason).toBe("contention");
    expect(rerouteMeasure?.bottleneckReason).not.toBe("contention");
    expect(rerouteMeasure!.itemsPerNs).toBeGreaterThan(hubMeasure!.itemsPerNs);
    expect(rerouteMeasure!.delivered).toBeGreaterThan(hubMeasure!.delivered);
  });

  it("makes the failure diagnosable: hub names the contended node and rate", () => {
    const [hub] = contentionFactoryArchitectures();
    const measured = measureFactoryThroughput(hub, [
      { atPs: 0, outputId: "out", value: "X" },
      { atPs: 40, outputId: "out", value: "Z" },
    ]);
    expect(measured.bottleneckNodeId).toBe("hub");
    expect(measured.bottleneckReason).toBe("contention");
    expect(measured.delivered).toBe(0);
    // Snapshot round-trips for save/reload like every other measurement.
    const restored = JSON.parse(JSON.stringify(measured)) as typeof measured;
    expect(
      measureFactoryThroughput(hub, [
        { atPs: 0, outputId: "out", value: "X" },
        { atPs: 40, outputId: "out", value: "Z" },
      ]),
    ).toEqual(restored);
  });
});
