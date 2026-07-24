import { describe, expect, it } from "vitest";
import { stageCopy, stageCopyCoverageIds } from "./stageCopy";
import { CURRICULUM_STAGES } from "./curriculumStages";

describe("curriculum stage copy names Living Device", () => {
  it("EN+PT blurbs and narratives stamp Living Device across the post-cert spine", () => {
    expect(stageCopyCoverageIds().length).toBeGreaterThanOrEqual(6);
    for (const st of CURRICULUM_STAGES) {
      const en = stageCopy(st.id, "en", st);
      expect(`${en.blurb} ${en.narrative}`, st.id).toMatch(/Living Device/i);
      const pt = stageCopy(st.id, "pt-BR", st);
      expect(`${pt.blurb} ${pt.narrative}`, st.id).toMatch(/Dispositivo Vivo/i);
    }
  });
});
