import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { CURRICULUM_STAGES } from "./curriculumStages";

const SPINE = [
  "spine.labPathTip",
  "spine.tipBlurb",
  "spine.nextExplainTip",
  "spine.nextBuildTip",
  "spine.nextRunTip",
] as const;

describe("spine tips Law prefix + sequential Gate-2 foreshadow", () => {
  it("spine beat tips lead with Law/Lei; sequential names Gate-2 transfer", () => {
    for (const k of SPINE) {
      expect(t(k, "en"), k).toMatch(/^Law:/);
      expect(t(k, "pt-BR"), k).toMatch(/^Lei:/);
      expect(t(k, "en"), k).toMatch(/Living Device/);
      expect(t(k, "pt-BR"), k).toMatch(/Dispositivo Vivo/);
    }
    expect(t("spine.nextBuildTip", "en")).toMatch(/BUILD|spine wires/i);
    expect(t("spine.nextRunTip", "en")).toMatch(/RUN|Core lab/i);
    expect(t("spine.nextExplainTip", "en")).toMatch(/EXPLAIN|blueprint/i);

    const seq = CURRICULUM_STAGES.find((s) => s.id === "sequential")!;
    const text = seq.narrative + " " + seq.blurb;
    expect(text).toMatch(/Living Device/);
    expect(text).toMatch(/Gate-2|elective/i);
    expect(text).toMatch(/CMOS|hazard|Mealy|tri-state|predict|sequential/i);

    for (const sid of ["boolean", "width", "structure", "rv32i_build", "pipeline"] as const) {
      const st = CURRICULUM_STAGES.find((s) => s.id === sid)!;
      expect(st.narrative + " " + st.blurb, sid).toMatch(/Living Device/);
    }
  });
});
