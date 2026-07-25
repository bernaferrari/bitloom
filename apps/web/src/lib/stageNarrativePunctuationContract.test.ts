import { describe, expect, it } from "vitest";
import { CURRICULUM_STAGES } from "./curriculumStages";

const IDS = ["boolean", "sequential", "width", "structure", "rv32i_build", "pipeline"] as const;

describe("stage narrative punctuation after specialty grafts", () => {
  it("keeps Living Device/Gate-2 electives readable with sentence boundaries", () => {
    for (const sid of IDS) {
      const st = CURRICULUM_STAGES.find((s) => s.id === sid)!;
      for (const text of [st.narrative, st.blurb]) {
        expect(text, sid).toMatch(/Living Device/);
        expect(text, sid).toMatch(/elective|Elective|optional/i);
        // no smashed clauses: lowercase letter immediately followed by Capital graft without punctuation
        expect(text, sid).not.toMatch(
          /(?:Device|lamps|honesty|depth|stage|fabric) (?:Bus electives|Branch-predict|Static discipline|Tri-state|Post-cert|Mealy\/Moore|Cache\/AMAT|Memory hierarchy|CMOS guts|Datapath width)/,
        );
        // still coherent
        if (sid === "pipeline" || sid === "rv32i_build" || sid === "structure" || sid === "boolean") {
          expect(text + st.narrative + st.blurb, sid).toMatch(/Gate-2/i);
        }
      }
    }
    const rv = CURRICULUM_STAGES.find((s) => s.id === "rv32i_build")!;
    expect(rv.labPath.join(" ")).toMatch(/sf\.rv32i-build.*sf\.rv-explain.*sf\.rv32i-sum|sf\.rv32i-build/);
  });
});
