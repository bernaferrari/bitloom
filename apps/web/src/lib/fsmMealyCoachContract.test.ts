import { describe, expect, it } from "vitest";
import { buildFsmSnap, initialFsmState, machineForMission, stepFsm } from "./fsmCoach";

describe("FSM Mealy seq-10 coach surface", () => {
  it("pulses Y on 1→0 after remembering 1", () => {
    expect(machineForMission("sf.seq-10")).toBe("seq10");
    let s = initialFsmState("seq10");
    let r = stepFsm("seq10", s, "1");
    expect(r.y).toBe("0");
    s = r.stateId;
    r = stepFsm("seq10", s, "0");
    expect(r.y).toBe("1");
    const snap = buildFsmSnap({
      machine: "seq10",
      stateId: r.stateId,
      input: "0",
      lastY: r.y,
      trace: ["S1/A=0→S0 Y=1"],
    });
    expect(snap.lastY).toBe("1");
    expect(snap.blurb.toLowerCase() + snap.whyState.toLowerCase()).toMatch(/mealy|history|prev/);
  });
});
