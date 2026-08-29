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
        expect(text, sid).not.toMatch(
          /(?:Device|lamps|honesty|depth|stage|fabric) (?:Bus electives|Branch-predict|Static discipline|Tri-state|Post-cert|Mealy\/Moore|Cache\/AMAT|Memory hierarchy|CMOS guts|Datapath width|Optional hazard|CMOS pMOS)/,
        );
        expect(text, sid).not.toMatch(
          /Living Device (?:CMOS|Optional|Bus electives|Branch-predict)/,
        );
      }
      const both = st.narrative + " " + st.blurb;
      if (sid === "pipeline" || sid === "rv32i_build" || sid === "structure" || sid === "boolean") {
        expect(both, sid).toMatch(/Gate-2/i);
      }
    }
    const rv = CURRICULUM_STAGES.find((s) => s.id === "rv32i_build")!;
    expect(rv.labPath.join(" ")).toMatch(/sf\.rv32i-build/);
    expect(rv.labPath.indexOf("sf.rv-explain")).toBeGreaterThan(
      rv.labPath.indexOf("sf.rv32i-build"),
    );
  });
});
