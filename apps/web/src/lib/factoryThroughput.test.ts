import { describe, expect, it } from "vitest";
import {
  compareFactoryArchitectures,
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
    expect(measureFactoryThroughput(architecture, [
      { atPs: 0, outputId: "out-a", value: "1" },
      { atPs: 40, outputId: "out-b", value: "1" },
    ])).toEqual(restored);
  });
});
