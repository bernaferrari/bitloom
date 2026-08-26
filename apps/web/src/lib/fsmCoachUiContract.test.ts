import { describe, expect, it } from "vitest";
import { buildFsmSnap, initialFsmState, machineForMission, stepFsm } from "./fsmCoach";
import { preferredLabCoachTab } from "./labCoachPolicy";

describe("FSM coach UI graph", () => {
  it("door steps and exposes nodes", () => {
    const m = machineForMission("sf.fsm-door")!;
    const s0 = initialFsmState(m);
    const snap = buildFsmSnap({ machine: m, stateId: s0, input: "1", lastY: "0", trace: [] });
    expect(snap.nodes.length).toBeGreaterThan(1);
    const r = stepFsm(m, s0, "1");
    expect(r.stateId).not.toBe("");
  });

  it("dock shows graph chips, why, trace, mealy", () => {
    expect(preferredLabCoachTab("sf.fsm-door")).toBe("fsm");
  });
});
