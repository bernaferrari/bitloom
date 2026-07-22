
import { describe, expect, it, beforeEach } from "vitest";
import { checkMission, missionById, MISSIONS } from "./missions";
import {
  markCoreLabPass,
  resetCoreLabPass,
  coreLabPassed,
} from "./coreLabGate";
import {
  CERTIFICATION_CAPSULE_IDS,
  certificationComplete,
  needsPathChoice,
  defaultCampaign,
  nextCertificationId,
} from "./campaignPaths";
import { nextMissionAfterClear } from "./nextMission";
import { runProgram, DEMO_PROGRAMS, checkExpect } from "./rv32iMini";

describe("sf.rv32i-sum cert finale", () => {
  beforeEach(() => {
    resetCoreLabPass();
  });

  it("sum3 program produces x5=6", () => {
    const demo = DEMO_PROGRAMS.find((d) => d.id === "sum3")!;
    const r = runProgram(demo.source, "single");
    const ck = checkExpect(r, demo.expect!);
    expect(ck.ok, JSON.stringify(ck.mismatches)).toBe(true);
    expect(r.regs[5]).toBe(6);
  });

  it("mission blocked until core lab pass; then clears", () => {
    const m = missionById("sf.rv32i-sum")!;
    const comps = [
      { id: "a", typeId: "C-INPUT", x: 200, y: 220, label: "A" },
      { id: "y", typeId: "C-OUTPUT", x: 480, y: 220, label: "Y" },
    ] as never[];
    const wires = [
      { id: "w1", points: [{ x: 228, y: 234 }, { x: 480, y: 234 }] },
    ] as never[];
    expect(checkMission(m, comps, wires).ok).toBe(false);
    expect(checkMission(m, comps, wires).message || "").toMatch(/Core lab|Sum 1/i);
    markCoreLabPass("sum3");
    expect(coreLabPassed("sum3")).toBe(true);
    expect(checkMission(m, comps, wires).ok).toBe(true);
  });

  it("full cert unlocks path choice", () => {
    const completed = [...CERTIFICATION_CAPSULE_IDS];
    expect(certificationComplete(completed)).toBe(true);
    expect(nextCertificationId(completed.slice(0, -1))).toBe("sf.rv32i-sum");
    expect(
      nextMissionAfterClear({
        completed: completed.slice(0, -1),
        currentId: "sf.timing-delay",
        unlockedIds: new Set(MISSIONS.map((x) => x.id)),
        catalogIds: MISSIONS.map((x) => x.id),
      }),
    ).toBe("sf.rv32i-sum");
    const camp = {
      ...defaultCampaign(),
      completed,
      certificationComplete: true,
      pathId: undefined as string | undefined,
    };
    expect(needsPathChoice(camp)).toBe(true);
  });
});
