import { describe, expect, it } from "vitest";
import { deriveThroughputGoal } from "./missions";
import { demandProfile } from "./demandDial";
import { socketsForDemand } from "./livingDevice";

describe("deriveThroughputGoal", () => {
  it("derives foundry goals from DemandProfile sockets", () => {
    const goal = deriveThroughputGoal({ domainId: "microarchitecture", scaffold: "living" });
    // Tier 1 (matrix): 8x8 grid soft-laddered to 8 sockets -> ceil(8/2) = 4,
    // clamped at the crossroads floor of 4 settled items per window.
    expect(goal).toBe(Math.max(4, Math.ceil(socketsForDemand(demandProfile(1)) / 2)));
    expect(goal).toBeGreaterThanOrEqual(4);
  });

  it("tiers goals across the predict and timed scaffolds", () => {
    const predict = deriveThroughputGoal({ domainId: "microarchitecture", scaffold: "predict" });
    const timed = deriveThroughputGoal({ domainId: "microarchitecture", scaffold: "timed" });
    // Higher scaffolds see higher demand dials — same formula, higher tier.
    expect(predict).toBe(Math.max(4, Math.ceil(socketsForDemand(demandProfile(2)) / 2)));
    expect(timed).toBe(Math.max(4, Math.ceil(socketsForDemand(demandProfile(3)) / 2)));
  });

  it("stays undefined outside foundry throughput scaffolds", () => {
    expect(deriveThroughputGoal({ domainId: "cmos", scaffold: "living" })).toBeUndefined();
    for (const scaffold of ["limited", "blueprint", "delayed"] as const) {
      expect(deriveThroughputGoal({ domainId: "microarchitecture", scaffold })).toBeUndefined();
    }
    expect(
      deriveThroughputGoal({ domainId: "microarchitecture", scaffold: undefined }),
    ).toBeUndefined();
  });

  it("is deterministic across repeated calls", () => {
    const a = deriveThroughputGoal({ domainId: "microarchitecture", scaffold: "living" });
    const b = deriveThroughputGoal({ domainId: "microarchitecture", scaffold: "living" });
    expect(a).toBe(b);
  });
});
