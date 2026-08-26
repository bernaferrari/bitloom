import { describe, expect, it } from "vitest";
import { CURRICULUM_STAGES } from "./curriculumStages";
import { missionById } from "./missions";
import { hasPrimaryAssembleCoach } from "./firstHour";

/** Living labPath desks that must keep a primary assemble / CODE coach. */
const COACH_DESKS = [
  "sf.or-cover",
  "sf.load-use-stall",
  "sf.ready-valid",
  "sf.tag-hit",
  "sf.stall-tax",
  "sf.forward-mux",
  "sf.wb-mux",
  "sf.two-ff",
  "sf.edge-rise",
  "sf.sr-nor",
  "sf.counter2",
  "sf.cmp-gt",
  "sf.setup-live",
  "sf.reg-hold",
  "sf.seq-10",
  "sf.rom-lut",
  "sf.pri-enc",
  "sf.dec24",
  "sf.mem-bit",
  "sf.alu-bit",
  "sf.jk-ff",
  "sf.traffic",
  "sf.add2",
  "sf.mutex-light",
  "sf.pla-sop",
  "sf.alu-w4",
  "sf.add-w4",
  "sf.alu-w8",
  "sf.alu-or",
  "sf.shift2",
  "sf.counter4",
  "sf.gray2",
  "sf.ring3",
  "sf.uart-shift",
  "sf.reg-w4",
  "sf.branch-pc",
  "sf.regfile2",
  "sf.rv-decode",
  "sf.rv32i-build",
  "sf.rv32i-sum",
] as const;

describe("living MIT spine coach coverage (stranger softlock bar)", () => {
  it("every living labPath capsule has primary assemble coach + studio one-click/CODE path", () => {
    const livingLabPath = new Set<string>();
    for (const stage of CURRICULUM_STAGES) {
      for (const id of stage.labPath ?? []) {
        const m = missionById(id);
        if (m?.scaffold === "living") livingLabPath.add(id);
      }
    }

    const missingLabPath: string[] = [];
    for (const id of livingLabPath) {
      if (!hasPrimaryAssembleCoach(id)) missingLabPath.push(id);
    }
    expect(missingLabPath, missingLabPath.join(" | ")).toEqual([]);

    const missingDesks: string[] = [];
    for (const id of COACH_DESKS) {
      if (!hasPrimaryAssembleCoach(id)) missingDesks.push(id);
    }
    expect(missingDesks, missingDesks.join(" | ")).toEqual([]);
  });
});
