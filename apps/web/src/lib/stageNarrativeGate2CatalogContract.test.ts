import { describe, expect, it } from "vitest";
import { CURRICULUM_STAGES } from "./curriculumStages";

const STAGES = ["boolean", "sequential", "width", "structure", "rv32i_build", "pipeline"] as const;

describe("stage narratives: one Gate-2 catalog, not graft walls", () => {
  it("each spine stage keeps Living Device + electives + single Gate-2 catalog under length cap", () => {
    for (const sid of STAGES) {
      const st = CURRICULUM_STAGES.find((s) => s.id === sid);
      expect(st, sid).toBeTruthy();
      const narr = st!.narrative;
      const blurb = st!.blurb;
      expect(narr, sid).toMatch(/Living Device/);
      expect(blurb, sid).toMatch(/Living Device|elective|Gate-2|MIT/i);
      const catalogs = (narr.match(/Gate-2 transfer catalog on Living Device/gi) || []).length;
      expect(catalogs, sid).toBe(1);
      const graftRepeats = (narr.match(/stay optional Gate-2/gi) || []).length;
      expect(graftRepeats, sid).toBe(0);
      expect(narr.length, sid).toBeLessThan(1600);
      expect(blurb.length, sid).toBeLessThan(320);
      expect(blurb, sid).toMatch(/^Law:/);
      if (sid === "boolean") expect(narr).toMatch(/K-map|PLA|combinational|Gate-2/i);
      if (sid === "sequential") expect(narr).toMatch(/setup|hold|FSM|metastability|Gate-2/i);
      if (sid === "width") expect(narr).toMatch(/ALU|CLA|width|Gate-2/i);
      if (sid === "structure") expect(narr).toMatch(/datapath|memory|structure|Gate-2/i);
      if (sid === "rv32i_build") expect(narr).toMatch(/RV32I|decode|spine|Gate-2/i);
      if (sid === "pipeline") expect(narr).toMatch(/hazard|forward|stall|pipeline|Gate-2/i);
    }
  });
});
