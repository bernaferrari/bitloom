import { describe, expect, it } from "vitest";
import { demandProfile } from "./demandDial";
import { computeExecutedTraceThroughput, computeThroughput } from "./throughput";
import {
  gridEdgeForDemand,
  isLitValue,
  sampleLivingDevice,
  socketsForDemand,
  sortEmitters,
} from "./livingDevice";

describe("livingDevice", () => {
  const verifiedThroughput = computeExecutedTraceThroughput({
    executedCycles: 1,
    declaredClockHz: 30,
    gateCount: 8,
  });

  it("maps board emitters onto the demand grid and scores fabric pressure", () => {
    const d1 = demandProfile(1);
    expect(socketsForDemand(d1)).toBe(8);
    expect(gridEdgeForDemand(d1)).toBe(8);

    const emitters = Array.from({ length: 8 }, (_, i) => ({
      id: `led${i}`,
      typeId: "C-LED",
      x: i * 10,
      y: 0,
      nodeKey: `led${i}.a`,
    }));
    const values = Object.fromEntries(
      emitters.map((e, i) => [e.nodeKey!, i % 2 === 0 ? "1" : "0"]),
    );
    const snap = sampleLivingDevice({
      profile: d1,
      emitters,
      values,
      throughput: verifiedThroughput,
      simRunning: true,
    });
    expect(snap.grid).toBe(8);
    expect(snap.emitterCount).toBe(8);
    expect(snap.coverageMet).toBe(true);
    expect(snap.litCount).toBe(4);
    expect(snap.cells.length).toBe(64);
    expect(snap.cells.filter((c) => c.emitterId).length).toBe(8);
    expect(snap.flowing).toBe(true);

    const starved = sampleLivingDevice({
      profile: d1,
      emitters: emitters.slice(0, 2),
      values,
      throughput: verifiedThroughput,
      simRunning: true,
    });
    expect(starved.coverageMet).toBe(false);
    expect(starved.flowing).toBe(false);

    expect(isLitValue("1")).toBe(true);
    expect(isLitValue("0")).toBe(false);
    expect(
      sortEmitters([
        { id: "b", typeId: "C-LED", x: 0, y: 20 },
        { id: "a", typeId: "C-LED", x: 0, y: 10 },
      ]).map((e) => e.id),
    ).toEqual(["a", "b"]);
  });

  it("never marks preview or wall-clock compatibility samples as flowing", () => {
    const profile = demandProfile(0);
    const emitters = [{ id: "led0", typeId: "C-LED", x: 0, y: 0, nodeKey: "led0.a" }];

    const paused = sampleLivingDevice({
      profile,
      emitters,
      values: { "led0.a": "1" },
      simRunning: false,
      throughput: verifiedThroughput,
    });
    const legacy = sampleLivingDevice({
      profile,
      emitters,
      values: { "led0.a": "1" },
      simRunning: true,
      throughput: computeThroughput({
        cycles: 1_000,
        wallMs: 1,
        gateCount: 1,
      }),
    });

    expect(paused).toMatchObject({
      coverageMet: true,
      capacityOk: true,
      measuredPixelHz: 0,
      throughputVerified: false,
      flowing: false,
    });
    expect(legacy).toMatchObject({
      measuredPixelHz: 0,
      throughputVerified: false,
      flowing: false,
      bottleneck: "throughput",
    });
  });
});
