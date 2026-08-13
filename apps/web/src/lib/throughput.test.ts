import { describe, expect, it } from "vitest";
import { computeExecutedTraceThroughput, computeThroughput } from "./throughput";

describe("executed trace throughput", () => {
  it("derives a deterministic rate from simulated time", () => {
    const snapshot = computeExecutedTraceThroughput({
      executedCycles: 4,
      simulatedTimePs: 2_000_000,
      gateCount: 10,
      wireCount: 12,
      toggles: 8,
    });

    expect(snapshot).toMatchObject({
      cps: 2_000_000,
      activity: 0.2,
      executedCycles: 4,
      simulatedTimePs: 2_000_000,
      basis: "simulated-time",
      demandEligible: true,
    });
  });

  it("uses an explicit design clock for untimed traces", () => {
    const snapshot = computeExecutedTraceThroughput({
      executedCycles: 12,
      declaredClockHz: 60,
      gateCount: 4,
      toggles: 2,
    });

    expect(snapshot.cps).toBe(60);
    expect(snapshot.basis).toBe("declared-clock");
    expect(snapshot.demandEligible).toBe(true);
  });

  it("does not let logical cycles or browser wall time prove demand", () => {
    const untimed = computeExecutedTraceThroughput({
      executedCycles: 100,
      gateCount: 5,
    });
    const legacy = computeThroughput({
      cycles: 100,
      wallMs: 1,
      gateCount: 5,
    });

    expect(untimed).toMatchObject({
      cps: 0,
      basis: "logical-cycles",
      demandEligible: false,
    });
    expect(legacy.cps).toBe(100_000);
    expect(legacy.basis).toBe("legacy-wall-clock");
    expect(legacy.demandEligible).toBe(false);
  });
});
