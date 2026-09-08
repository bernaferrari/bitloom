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
  it("counts transaction pixel throughput once, regardless of the number of emitters", () => {
    const snap = sampleLivingDevice({
      profile: demandProfile(1),
      simRunning: true,
      emitters: Array.from({ length: 8 }, (_, i) => ({
        id: `out${i}`,
        typeId: "C-LED",
        x: i,
        y: 0,
      })),
      transactions: {
        accepted: 8,
        backpressured: 0,
        throughputPerNs: 0.00000001,
        acceptedTransactions: Array.from({ length: 8 }, (_, i) => ({
          causalId: `pixel${i}`,
          channelId: `out${i}`,
          data: "0",
          acceptedAtPs: 0,
        })),
      },
    });
    expect(snap.measuredPixelHz).toBe(10);
    expect(snap.flowing).toBe(false);
    expect(snap.bottleneck).toBe("throughput");
  });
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

  it("uses accepted transaction throughput for the bounded display workload", () => {
    const profile = demandProfile(0);
    const snap = sampleLivingDevice({
      profile,
      emitters: [{ id: "led0", typeId: "C-LED", x: 0, y: 0, nodeKey: "led0.a" }],
      values: { "led0.a": "1" },
      simRunning: true,
      // Deliberately no board capacity: accepted workload, not capacity points,
      // is the success signal for this transaction-backed slice.
      board: { emitters: 1, sealedChips: 0 },
      transactions: {
        accepted: 1,
        backpressured: 0,
        throughputPerNs: 0.001,
        acceptedTransactions: [
          { causalId: "display:r0", channelId: "led0", data: "1", acceptedAtPs: 10 },
        ],
      },
    });
    expect(snap.flowing).toBe(true);
    expect(snap.acceptedTransactions).toBe(1);
    expect(snap.transactionCausalIds).toEqual(["display:r0"]);
    expect(snap.economy).toMatchObject({
      targetTransactions: 1,
      acceptedTransactions: 1,
      state: "flowing",
      pressure: 0,
    });
  });

  it("exposes transaction starvation as throughput bottleneck with causal evidence", () => {
    const profile = demandProfile(1);
    const snap = sampleLivingDevice({
      profile,
      emitters: Array.from({ length: 8 }, (_, i) => ({
        id: `led${i}`,
        typeId: "C-LED",
        x: i,
        y: 0,
      })),
      values: Object.fromEntries(Array.from({ length: 8 }, (_, i) => [`led${i}`, "1"])),
      simRunning: true,
      board: { emitters: 8, sealedChips: 0 },
      transactions: {
        accepted: 0,
        backpressured: 3,
        throughputPerNs: 0,
        acceptedTransactions: [],
      },
    });
    expect(snap.flowing).toBe(false);
    expect(snap.bottleneck).toBe("throughput");
    expect(snap.backpressuredTransactions).toBe(3);
    expect(snap.economy.state).toBe("backpressured");
    expect(snap.economy.pressure).toBe(1);
  });
});
