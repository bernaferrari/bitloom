import { describe, expect, it } from "vitest";
import {
  CROSSROADS_TARGET_DELIVERED,
  CROSSROADS_WINDOW_PS,
  classifyCrossroadsArchitecture,
  deserializeCrossroadsState,
  loadCrossroadsState,
  probeFactoryCrossroads,
  saveCrossroadsState,
  serializeCrossroadsState,
} from "./factoryCrossroads";
import {
  inverterFactoryArchitectures,
  measureFactoryThroughput,
  type FactorySimEvent,
} from "./factoryThroughput";

/** Wide stamping: two parallel chips settle twice inside the window. */
const WIDE_EVENTS: FactorySimEvent[] = [
  { atPs: 40, outputId: "out-a", value: "1" },
  { atPs: 40, outputId: "out-b", value: "1" },
  { atPs: 80, outputId: "out-a", value: "0" },
  { atPs: 80, outputId: "out-b", value: "0" },
  { atPs: 120, outputId: "out-a", value: "1" },
  { atPs: 120, outputId: "out-b", value: "1" },
  { atPs: 160, outputId: "out-a", value: "0" },
  { atPs: 160, outputId: "out-b", value: "0" },
];

/** Deep reuse: one chained output settles four times across the window. */
const DEEP_EVENTS: FactorySimEvent[] = [
  { atPs: 80, outputId: "out", value: "1" },
  { atPs: 160, outputId: "out", value: "1" },
  { atPs: 240, outputId: "out", value: "1" },
  { atPs: 320, outputId: "out", value: "1" },
];

describe("factory crossroads — both strategies are viable", () => {
  const [wide, deep] = inverterFactoryArchitectures();

  it("classifies topology into wide-stamp vs deep-reuse", () => {
    expect(classifyCrossroadsArchitecture(wide)).toBe("wide-stamp");
    expect(classifyCrossroadsArchitecture(deep)).toBe("deep-reuse");
    expect(classifyCrossroadsArchitecture(null)).toBe("incomplete");
    expect(classifyCrossroadsArchitecture({ id: "x", nodes: [], edges: [] })).toBe("incomplete");
  });

  it("wide parallel stamping reaches the demand within the window", () => {
    const probe = probeFactoryCrossroads(wide, WIDE_EVENTS);
    expect(probe.strategy).toBe("wide-stamp");
    expect(probe.passed).toBe(true);
    expect(probe.measurement?.delivered).toBeGreaterThanOrEqual(CROSSROADS_TARGET_DELIVERED);
    expect(probe.measurement?.windowPs).toBeLessThanOrEqual(CROSSROADS_WINDOW_PS);
    // coach copy names the tradeoff, never punishes the choice
    expect(probe.message).toMatch(/Wide stamping cleared/i);
    expect(probe.message).toMatch(/Deep reuse clears it too/i);
  });

  it("deep chained reuse also reaches the same demand", () => {
    const probe = probeFactoryCrossroads(deep, DEEP_EVENTS);
    expect(probe.strategy).toBe("deep-reuse");
    expect(probe.passed).toBe(true);
    expect(probe.measurement?.delivered).toBeGreaterThanOrEqual(CROSSROADS_TARGET_DELIVERED);
    expect(probe.message).toMatch(/Deep reuse cleared/i);
    expect(probe.message).toMatch(/Wide stamping clears it too/i);
  });

  it("neither strategy is ranked above the other by the probe verdict", () => {
    const wideProbe = probeFactoryCrossroads(wide, WIDE_EVENTS);
    const deepProbe = probeFactoryCrossroads(deep, DEEP_EVENTS);
    expect(wideProbe.passed).toBe(deepProbe.passed);
    // both coach lines name the alternative as equally legal
    expect(wideProbe.message).toMatch(/too/i);
    expect(deepProbe.message).toMatch(/too/i);
  });
});

describe("factory crossroads — failure and recovery", () => {
  const [wide, deep] = inverterFactoryArchitectures();

  it("a doubled gate delay starves deep reuse below target (window miss)", () => {
    // Deep chain at 2× delay: each item lands 160 ps apart → window blows past 400 ps.
    const slowEvents: FactorySimEvent[] = [
      { atPs: 160, outputId: "out", value: "1" },
      { atPs: 320, outputId: "out", value: "1" },
      { atPs: 480, outputId: "out", value: "1" },
      { atPs: 640, outputId: "out", value: "1" },
    ];
    const probe = probeFactoryCrossroads(deep, slowEvents);
    expect(probe.passed).toBe(false);
    expect(probe.measurement?.delivered).toBeGreaterThanOrEqual(CROSSROADS_TARGET_DELIVERED);
    // delivered was enough — the critical path ate the window
    expect(probe.message).toMatch(/critical path ate the margin/i);
    expect(measureFactoryThroughput(deep, slowEvents).windowPs).toBeGreaterThan(
      CROSSROADS_WINDOW_PS,
    );
  });

  it("contention fails both architectures until drivers settle", () => {
    const contended: FactorySimEvent[] = [
      { atPs: 40, outputId: "out-a", value: "X" },
      { atPs: 80, outputId: "out-a", value: "X" },
      { atPs: 120, outputId: "out-a", value: "X" },
      { atPs: 160, outputId: "out-a", value: "X" },
    ];

    const wideProbe = probeFactoryCrossroads(wide, contended);
    expect(wideProbe.passed).toBe(false);
    expect(wideProbe.measurement?.bottleneckReason).toBe("contention");
    expect(wideProbe.message).toMatch(/contention/i);

    const deepProbe = probeFactoryCrossroads(
      deep,
      contended.map((e) => ({ ...e, outputId: "out" })),
    );
    expect(deepProbe.passed).toBe(false);
    expect(deepProbe.message).toMatch(/contention/i);
  });

  it("recovery: after settling drivers the same architecture clears", () => {
    const [architecture] = inverterFactoryArchitectures();
    const contended: FactorySimEvent[] = [
      { atPs: 40, outputId: "out-a", value: "X" },
      { atPs: 80, outputId: "out-a", value: "X" },
    ];
    expect(probeFactoryCrossroads(architecture, contended).passed).toBe(false);
    const recovered = probeFactoryCrossroads(architecture, [
      { atPs: 40, outputId: "out-a", value: "1" },
      { atPs: 40, outputId: "out-b", value: "1" },
      { atPs: 80, outputId: "out-a", value: "1" },
      { atPs: 80, outputId: "out-b", value: "1" },
      { atPs: 120, outputId: "out-a", value: "1" },
      { atPs: 120, outputId: "out-b", value: "1" },
      { atPs: 160, outputId: "out-a", value: "1" },
      { atPs: 160, outputId: "out-b", value: "1" },
    ]);
    expect(recovered.passed).toBe(true);
    expect(recovered.measurement?.bottleneckReason).not.toBe("contention");
  });

  it("an empty board cannot pass the probe", () => {
    const probe = probeFactoryCrossroads(null, []);
    expect(probe.strategy).toBe("incomplete");
    expect(probe.passed).toBe(false);
    expect(probe.message).toMatch(/Stamp/i);
  });
});

describe("factory crossroads — save/reload neutrality", () => {
  it("probe results round-trip through JSON without drift", () => {
    const [wide] = inverterFactoryArchitectures();
    const first = probeFactoryCrossroads(wide, WIDE_EVENTS);
    const restored = JSON.parse(JSON.stringify(first)) as typeof first;
    expect(restored).toEqual(first);
    // re-probing after a persisted restore yields identical measurements
    expect(probeFactoryCrossroads(wide, WIDE_EVENTS)).toEqual(first);
  });

  it("measurement survives foundry floor persistence shape", () => {
    const [, deep] = inverterFactoryArchitectures();
    const measurement = measureFactoryThroughput(deep, DEEP_EVENTS);
    // FoundryFloorState persists via JSON (loadFoundryFloor/saveFoundryFloor)
    const blob = JSON.parse(JSON.stringify({ measurement })) as typeof measurement extends never
      ? never
      : { measurement: typeof measurement };
    expect(blob.measurement.delivered).toBe(measurement.delivered);
    expect(blob.measurement.itemsPerNs).toBeCloseTo(measurement.itemsPerNs, 10);
    expect(blob.measurement.bottleneckNodeId).toBe(measurement.bottleneckNodeId);
  });
});

describe("factory crossroads — serialized save state", () => {
  it("a winning probe state survives a JSON round-trip without drift", () => {
    const [wide] = inverterFactoryArchitectures();
    const won = probeFactoryCrossroads(wide, WIDE_EVENTS);
    expect(won.passed).toBe(true);

    const restored = deserializeCrossroadsState(serializeCrossroadsState(won));
    expect(restored).not.toBeNull();
    expect(restored!.passed).toBe(true);
    expect(restored!.strategy).toBe("wide-stamp");
    expect(restored!.measurement).toEqual(won.measurement);
    // Reload neutrality: the persisted verdict matches a fresh probe exactly.
    expect(restored).toEqual({
      version: 1,
      strategy: won.strategy,
      targetDelivered: won.targetDelivered,
      windowPs: won.windowPs,
      passed: won.passed,
      message: won.message,
      measurement: won.measurement,
    });
  });

  it("also round-trips a loss and an incomplete board", () => {
    const [, deep] = inverterFactoryArchitectures();
    const slow: FactorySimEvent[] = [
      { atPs: 160, outputId: "out", value: "1" },
      { atPs: 320, outputId: "out", value: "1" },
      { atPs: 480, outputId: "out", value: "1" },
      { atPs: 640, outputId: "out", value: "1" },
    ];
    const lost = deserializeCrossroadsState(
      serializeCrossroadsState(probeFactoryCrossroads(deep, slow)),
    );
    expect(lost?.passed).toBe(false);

    const incomplete = deserializeCrossroadsState(
      serializeCrossroadsState(probeFactoryCrossroads(null, [])),
    );
    expect(incomplete?.strategy).toBe("incomplete");
    expect(incomplete?.measurement).toBeNull();
  });

  it("rejects corrupt payloads instead of reviving a false win", () => {
    expect(deserializeCrossroadsState("{not json")).toBeNull();
    expect(deserializeCrossroadsState(JSON.stringify({ version: 2 }))).toBeNull();
    expect(
      deserializeCrossroadsState(JSON.stringify({ version: 1, strategy: "cheat", passed: true })),
    ).toBeNull();
  });

  it("isolates persisted demand evidence by project across reloads", () => {
    localStorage.clear();
    const [wide] = inverterFactoryArchitectures();
    const won = probeFactoryCrossroads(wide, WIDE_EVENTS);
    saveCrossroadsState("project/a", won);

    expect(loadCrossroadsState("project/a")).toMatchObject({
      passed: true,
      strategy: "wide-stamp",
      measurement: won.measurement,
    });
    expect(loadCrossroadsState("project/b")).toBeNull();
    localStorage.setItem("circuit-studio.crossroads.v1:project%2Fa", "{bad");
    expect(loadCrossroadsState("project/a")).toBeNull();
  });
});
