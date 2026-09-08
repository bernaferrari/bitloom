import { describe, expect, it } from "vitest";
import { demandProfile } from "./demandDial";
import { evaluateDemandEconomy } from "./demandEconomy";

describe("Demand Dial order economy", () => {
  it("requires a faster architecture at the final tier even with all 64 pixels present", () => {
    const trace = (latencyPs: number) => ({
      offered: 64,
      accepted: 64,
      backpressured: 0,
      acceptedTransactions: Array.from({ length: 64 }, (_, i) => ({
        causalId: `pixel:${i}`,
        latencyPs,
      })),
    });
    expect(evaluateDemandEconomy(demandProfile(4), trace(600)).state).toBe("flowing");
    const tooSlow = evaluateDemandEconomy(demandProfile(5), trace(600));
    expect(tooSlow).toMatchObject({
      state: "backpressured",
      acceptedTransactions: 0,
      lateTransactions: 64,
    });
    expect(tooSlow.lateCausalIds?.[0]).toBe("pixel:0");
    expect(evaluateDemandEconomy(demandProfile(5), trace(250)).state).toBe("flowing");
  });

  it("does not invent timing or let a duplicate overwrite a late pixel", () => {
    const result = evaluateDemandEconomy(
      { transactionTarget: 3, deadlinePs: 250 },
      {
        accepted: 4,
        acceptedTransactions: [
          { causalId: "missing-time" },
          { causalId: "late", latencyPs: 251 },
          { causalId: "late", latencyPs: 1 },
          { causalId: "on-time", latencyPs: 250 },
        ],
      },
    );
    expect(result).toMatchObject({
      acceptedTransactions: 1,
      lateTransactions: 1,
      untimedTransactions: 1,
    });
    expect(result.causalIds).toEqual(["on-time"]);
    expect(result.lateCausalIds).toEqual(["late"]);
  });
  it("creates a finite order from the selected tier", () => {
    const result = evaluateDemandEconomy(demandProfile(2), null);
    expect(result).toMatchObject({
      targetTransactions: 16,
      shortfallTransactions: 16,
      fulfillment: 0,
      pressure: 0,
      state: "unmeasured",
    });
  });

  it("uses accepted transactions as the only settled supply", () => {
    const result = evaluateDemandEconomy(demandProfile(1), {
      offered: 8,
      accepted: 3,
      backpressured: 5,
      acceptedTransactions: [
        { causalId: "display:1" },
        { causalId: "display:2" },
        { causalId: "display:3" },
      ],
    });
    expect(result).toMatchObject({
      targetTransactions: 8,
      offeredTransactions: 8,
      acceptedTransactions: 3,
      shortfallTransactions: 5,
      fulfillment: 3 / 8,
      pressure: 5 / 8,
      state: "backpressured",
    });
    expect(result.causalIds).toEqual(["display:1", "display:2", "display:3"]);
  });

  it("does not settle an aggregate accepted count without causal evidence", () => {
    const result = evaluateDemandEconomy(demandProfile(1), {
      offered: 8,
      accepted: 8,
      backpressured: 0,
      acceptedTransactions: [],
    });
    expect(result).toMatchObject({
      acceptedTransactions: 0,
      shortfallTransactions: 8,
      fulfillment: 0,
      pressure: 1,
      state: "starved",
    });
  });

  it("never accumulates debt or invents pressure after a fulfilled run", () => {
    const result = evaluateDemandEconomy(demandProfile(0), {
      offered: 4,
      accepted: 4,
      backpressured: 0,
      acceptedTransactions: [{ causalId: "a" }, { causalId: "b" }],
    });
    expect(result).toMatchObject({
      targetTransactions: 1,
      acceptedTransactions: 1,
      shortfallTransactions: 0,
      fulfillment: 1,
      pressure: 0,
      state: "flowing",
    });
  });

  it("caps malformed or over-supplied traces at the finite order size", () => {
    const result = evaluateDemandEconomy(
      { transactionTarget: 500 },
      {
        offered: Number.MAX_SAFE_INTEGER,
        accepted: Number.MAX_SAFE_INTEGER,
        backpressured: Number.MAX_SAFE_INTEGER,
        acceptedTransactions: Array.from({ length: 100 }, (_, i) => ({
          causalId: `r${i % 70}`,
        })),
      },
    );
    expect(result.targetTransactions).toBe(64);
    expect(result.acceptedTransactions).toBe(64);
    expect(result.offeredTransactions).toBe(64);
    expect(result.backpressuredTransactions).toBe(64);
    expect(result.causalIds).toHaveLength(64);
  });

  it("distinguishes starvation from explicit downstream backpressure", () => {
    expect(
      evaluateDemandEconomy(demandProfile(1), {
        offered: 0,
        accepted: 0,
        backpressured: 0,
      }).state,
    ).toBe("starved");
    expect(
      evaluateDemandEconomy(demandProfile(1), {
        offered: 2,
        accepted: 0,
        backpressured: 2,
      }).state,
    ).toBe("backpressured");
  });
});
