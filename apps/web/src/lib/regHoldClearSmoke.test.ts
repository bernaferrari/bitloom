
import { describe, expect, it } from "vitest";
import { checkMission, missionById } from "./missions";
import { regHoldBridgeSegments } from "./firstHour";
import { setPredLocked, setPredDraft, resetPredGate } from "./predGate";

describe("reg-hold geometry clear", () => {
  it("wired register passes checkRegisterHold path", () => {
    const m = missionById("sf.reg-hold")!;
    resetPredGate(false);
    setPredDraft({ Q: "0" });
    setPredLocked(true);
    const comps = [
      { id: "d", typeId: "C-INPUT", x: 180, y: 200, label: "D" },
      { id: "c", typeId: "C-INPUT", x: 180, y: 280, label: "CLK" },
      { id: "r", typeId: "C-REGISTER", x: 360, y: 200, label: "" },
      { id: "q", typeId: "C-OUTPUT", x: 560, y: 208, label: "Q" },
    ] as never[];
    const segs = regHoldBridgeSegments(comps as never)!;
    const wires = [
      { id: "w1", points: segs.dToReg.flatMap((p) => [p.x, p.y]) },
      { id: "w2", points: segs.clkToReg.flatMap((p) => [p.x, p.y]) },
      { id: "w3", points: segs.qToOut.flatMap((p) => [p.x, p.y]) },
    ] as never[];
    const r = checkMission(m, comps, wires);
    expect(r.ok).toBe(true);
  });
});
