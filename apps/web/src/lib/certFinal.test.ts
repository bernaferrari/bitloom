import { describe, expect, it } from "vitest";
import { checkMission, missionById, scoreBlueprintAnswer } from "./missions";
import { markCoreLabPass, resetCoreLabPass, coreLabPassed } from "./coreLabGate";
import {
  nextCertificationId,
  CERTIFICATION_CAPSULE_IDS,
  needsPathChoice,
  defaultCampaign,
  certificationComplete,
} from "./campaignPaths";

function W(id: string, pts: { x: number; y: number }[]) {
  return { id, points: pts };
}

describe("cert finale", () => {
  it("gate1-boss living NAND geometry", () => {
    const m = missionById("sf.gate1-boss")!;
    const comps = [
      { id: "a", typeId: "C-INPUT", x: 180, y: 200, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 180, y: 300, label: "B" },
      { id: "n", typeId: "C-NAND", x: 380, y: 240, label: "" },
      { id: "y", typeId: "C-LED", x: 560, y: 246, label: "Y" },
    ] as never[];
    const wires = [
      W("w1", [
        { x: 208, y: 214 },
        { x: 380, y: 252 },
      ]),
      W("w2", [
        { x: 208, y: 314 },
        { x: 380, y: 268 },
      ]),
      W("w3", [
        { x: 428, y: 260 },
        { x: 560, y: 260 },
      ]),
    ] as never[];
    const r = checkMission(m, comps, wires);
    expect(r.ok, r.message).toBe(true);
  });

  it("gate1-boss static finale rubric", () => {
    const m = missionById("sf.gate1-boss")!;
    const r = scoreBlueprintAnswer(
      "De Morgan: NOT A OR NOT B. Static CMOS NAND2 has four FETs. Holding Y needs a register/state/memory. VOH=3.0 into VIH=3.5 is illegal/no.",
      m.blueprint!,
    );
    expect(r.ok).toBe(true);
  });

  it("timing-not inverter geometry", () => {
    const m = missionById("sf.timing-delay")!;
    const comps = [
      { id: "a", typeId: "C-INPUT", x: 200, y: 220, label: "A" },
      { id: "n", typeId: "C-NOT", x: 380, y: 220, label: "" },
      { id: "y", typeId: "C-LED", x: 560, y: 220, label: "Y" },
    ] as never[];
    const wires = [
      W("w1", [
        { x: 228, y: 234 },
        { x: 380, y: 234 },
      ]),
      W("w2", [
        { x: 420, y: 234 },
        { x: 560, y: 234 },
      ]),
    ] as never[];
    const r = checkMission(m, comps, wires);
    expect(r.ok, r.message).toBe(true);
  });

  it("rv32i-sum requires core lab then passes", () => {
    resetCoreLabPass();
    const m = missionById("sf.rv32i-sum")!;
    const comps = [
      { id: "a", typeId: "C-INPUT", x: 200, y: 220, label: "A" },
      { id: "y", typeId: "C-LED", x: 480, y: 220, label: "Y" },
    ] as never[];
    const wires = [
      W("w1", [
        { x: 228, y: 234 },
        { x: 480, y: 234 },
      ]),
    ] as never[];
    expect(checkMission(m, comps, wires).ok).toBe(false);
    markCoreLabPass("sum3");
    expect(coreLabPassed("sum3")).toBe(true);
    expect(checkMission(m, comps, wires).ok).toBe(true);
  });

  it("needsPathChoice after full cert without exam", () => {
    const completed = [...CERTIFICATION_CAPSULE_IDS];
    expect(certificationComplete(completed)).toBe(true);
    const camp = { ...defaultCampaign(), completed, certificationComplete: true };
    expect(needsPathChoice(camp)).toBe(true);
    expect(needsPathChoice({ ...camp, pathId: "riscv" })).toBe(false);
  });

  it("cert spine ends at rv32i-sum", () => {
    expect(CERTIFICATION_CAPSULE_IDS.at(-1)).toBe("sf.rv32i-sum");
    const almost = CERTIFICATION_CAPSULE_IDS.slice(0, -1);
    expect(nextCertificationId(almost)).toBe("sf.rv32i-sum");
    expect(nextCertificationId([...almost, "sf.rv32i-sum"])).toBeUndefined();
  });
});
