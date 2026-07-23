import { describe, expect, it } from "vitest";
import { CURRICULUM_STAGES } from "./curriculumStages";
import { stageCopy } from "./stageCopy";
import { t } from "./i18n";

describe("curriculum stage blurbs keep factory language", () => {
  it("EN+PT stage blurbs mention Make Chip, Living Device, demand, or factory", () => {
    const reEn = /Make Chip|Living Device|demand|factory|stamp|seal/i;
    const rePt = /Make Chip|Dispositivo Vivo|demanda|fábrica|carimb|selo/i;
    expect(CURRICULUM_STAGES.length).toBeGreaterThan(4);
    for (const s of CURRICULUM_STAGES) {
      if (s.id === "foundations") continue; // cert stage may stay calm
      expect(s.blurb, s.id).toMatch(reEn);
      const pt = stageCopy(s.id, "pt-BR", s);
      expect(pt.blurb, s.id + " pt").toMatch(rePt);
    }
    expect(t("toast.stageClearedSpine", "en")).toMatch(/Living Device|factory|Support FAQ/i);
    const width = CURRICULUM_STAGES.find((s) => s.id === "width")!;
    expect(width.narrative).toMatch(/Make Chip|stamp/i);
    expect(stageCopy("width", "pt-BR", width).narrative).toMatch(/Make Chip|carimb/i);
    const rv = CURRICULUM_STAGES.find((s) => s.id === "rv32i_build")!;
    expect(rv.narrative).toMatch(/Living Device/i);
  });
});
