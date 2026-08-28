import { describe, expect, it } from "vitest";
import {
  compareFactoryArchitectures,
  contentionFactoryArchitectures,
  demandPressureArchitectures,
  delayScalingFactoryArchitectures,
  inverterFactoryArchitectures,
  measureFactoryThroughput,
  measureFactoryThroughputPerOutput,
  simulateFactoryEvents,
  starvationFactoryArchitectures,
  withDoubledDelay,
} from "./factoryThroughput";
import type { FactorySimEvent } from "./factoryThroughput";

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

describe("starvation slice — supply, not effort", () => {
  it("a source-starved lane ships nothing while a buffered lane wins", () => {
    const [starved, buffered] = starvationFactoryArchitectures();
    // The starved lane runs: its source and gate toggle, but the gate's other
    // input never asserts, so the sink only ever sees "0".
    const starvedEvents = [
      { atPs: 0, outputId: "in", value: "1" },
      { atPs: 30, outputId: "gate", value: "0" },
      { atPs: 30, outputId: "out", value: "0" },
      { atPs: 90, outputId: "out", value: "0" },
    ];
    const bufferedEvents = [
      { atPs: 30, outputId: "out", value: "1" },
      { atPs: 60, outputId: "out", value: "1" },
      { atPs: 90, outputId: "out", value: "1" },
      { atPs: 120, outputId: "out", value: "1" },
    ];
    const comparison = compareFactoryArchitectures([starved, buffered], {
      "starved-lane": starvedEvents,
      "buffered-lane": bufferedEvents,
    });
    expect(comparison.winnerId).toBe("buffered-lane");
    const starvedMeasure = comparison.measurements.find(
      (row) => row.architectureId === "starved-lane",
    );
    expect(starvedMeasure?.bottleneckReason).toBe("starved");
    expect(starvedMeasure?.delivered).toBe(0);
  });

  it("starvation is diagnosable, not blamed: activity without deliveries", () => {
    const [starved] = starvationFactoryArchitectures();
    const busy = measureFactoryThroughput(starved, [
      { atPs: 0, outputId: "in", value: "1" },
      { atPs: 30, outputId: "gate", value: "0" },
      { atPs: 60, outputId: "gate", value: "0" },
      { atPs: 90, outputId: "out", value: "0" },
    ]);
    expect(busy.bottleneckReason).toBe("starved");
    expect(busy.bottleneckNodeId).toBe("gate");
  });
});

describe("delay-scaling slice — redesign pressure", () => {
  it("doubling one gate's delayPs flips the winner", () => {
    const [wide, steady] = delayScalingFactoryArchitectures();
    const nominal = compareFactoryArchitectures([wide, steady], {
      "wide-burst": simulateFactoryEvents(wide, 3),
      "steady-line": simulateFactoryEvents(steady, 3),
    });
    expect(nominal.winnerId).toBe("wide-burst");

    const slowedWide = withDoubledDelay(wide, "drive");
    const after = compareFactoryArchitectures([slowedWide, steady], {
      "wide-burst": simulateFactoryEvents(slowedWide, 3),
      "steady-line": simulateFactoryEvents(steady, 3),
    });
    expect(after.winnerId).toBe("steady-line");
  });

  it("keeps traces deterministic from architecture facts alone", () => {
    const [wide] = delayScalingFactoryArchitectures();
    expect(simulateFactoryEvents(wide, 3)).toEqual(simulateFactoryEvents(wide, 3));
    // Doubling the pacing driver doubles both the arrival and the cadence.
    const nominalTrace = simulateFactoryEvents(wide, 2);
    const slowedTrace = simulateFactoryEvents(withDoubledDelay(wide, "drive"), 2);
    expect(slowedTrace.map((event) => event.atPs)).toEqual(
      nominalTrace.map((event) => event.atPs * 2),
    );
  });
});

describe("demand-pressure slice — who gets served", () => {
  // Both builds are asked to serve out-a AND out-b. The funnel traces show
  // out-b probed twice and pinned at "0"; the split settles both outputs on
  // the same 25ps cadence as the funnel's single lane.
  const funneledEvents: FactorySimEvent[] = [
    { atPs: 0, outputId: "in", value: "1" },
    { atPs: 25, outputId: "out-a", value: "1" },
    { atPs: 50, outputId: "out-b", value: "0" },
    { atPs: 75, outputId: "out-a", value: "1" },
    { atPs: 125, outputId: "out-a", value: "1" },
    { atPs: 175, outputId: "out-b", value: "0" },
  ];
  const splitEvents: FactorySimEvent[] = [
    { atPs: 0, outputId: "in", value: "1" },
    { atPs: 25, outputId: "out-a", value: "1" },
    { atPs: 25, outputId: "out-b", value: "1" },
    { atPs: 75, outputId: "out-a", value: "1" },
    { atPs: 75, outputId: "out-b", value: "1" },
    { atPs: 125, outputId: "out-a", value: "1" },
    { atPs: 125, outputId: "out-b", value: "1" },
  ];

  it("aggregate delivery hides a starved output; the per-output probe exposes it", () => {
    const [funneled] = demandPressureArchitectures();
    // Aggregate view: 3 settled deliveries land on out-a, so the line reads
    // as a healthy critical-path — nothing flags the unmet out-b demand.
    const aggregate = measureFactoryThroughput(funneled, funneledEvents);
    expect(aggregate.delivered).toBe(3);
    expect(aggregate.bottleneckReason).toBe("critical-path");

    // Per-output view: out-b shipped nothing while demand kept probing it.
    const perOutput = measureFactoryThroughputPerOutput(funneled, funneledEvents);
    expect(perOutput["out-a"]?.delivered).toBe(3);
    expect(perOutput["out-b"]?.delivered).toBe(0);
    expect(perOutput["out-b"]?.bottleneckReason).toBe("starved");
    expect(perOutput["out-b"]?.bottleneckNodeId).toBe("lane");
  });

  it("split capacity serves both demanded outputs and wins on total delivered", () => {
    const [, split] = demandPressureArchitectures();
    const perOutput = measureFactoryThroughputPerOutput(split, splitEvents);
    expect(perOutput["out-a"]?.delivered).toBe(3);
    expect(perOutput["out-b"]?.delivered).toBe(3);
    expect(perOutput["out-b"]?.bottleneckReason).not.toBe("starved");

    const comparison = compareFactoryArchitectures(demandPressureArchitectures(), {
      "funneled-demand": funneledEvents,
      "split-demand": splitEvents,
    });
    expect(comparison.winnerId).toBe("split-demand");
    const funneled = comparison.measurements.find(
      (row) => row.architectureId === "funneled-demand",
    );
    const splitMeasure = comparison.measurements.find(
      (row) => row.architectureId === "split-demand",
    );
    expect(splitMeasure!.delivered).toBe(6);
    expect(splitMeasure!.delivered).toBeGreaterThan(funneled!.delivered);
    // Same cadence, twice the served outputs — the split also wins on rate.
    expect(splitMeasure!.itemsPerNs).toBeGreaterThan(funneled!.itemsPerNs);
  });

  it("per-output measurements round-trip as deterministic snapshots", () => {
    const [funneled] = demandPressureArchitectures();
    const first = measureFactoryThroughputPerOutput(funneled, funneledEvents);
    const restored = JSON.parse(JSON.stringify(first)) as typeof first;
    expect(measureFactoryThroughputPerOutput(funneled, funneledEvents)).toEqual(restored);
    expect(Object.keys(restored).sort()).toEqual(["out-a", "out-b"]);
  });
});
