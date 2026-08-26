import { describe, expect, it } from "vitest";
import { CURRICULUM_STAGES } from "./curriculumStages";
import { supportFaqItems } from "./supportFaq";
import { t } from "./i18n";

describe("store CMOS pitch + stage narrative cross-links", () => {
  it("Steam About names CMOS specialty; stages keep Living Device electives coherent", () => {
    expect(t("welcome.body", "en")).toMatch(/Living Device|Make Chip|Predict/i);
    const by = Object.fromEntries(CURRICULUM_STAGES.map((s) => [s.id, s]));
    const boolean = by.boolean;
    const sequential = by.sequential;
    const width = by.width;
    const structure = by.structure;
    const pipeline = by.pipeline;
    const rv32i = by.rv32i_build;
    expect(boolean).toBeDefined();
    expect(sequential).toBeDefined();
    expect(width).toBeDefined();
    expect(structure).toBeDefined();
    expect(pipeline).toBeDefined();
    expect(rv32i).toBeDefined();
    expect(boolean!.capsuleIds).toEqual(
      expect.arrayContaining(["sf.cmos-inv", "sf.static-hazard"]),
    );
    expect(sequential!.narrative + sequential!.blurb).toMatch(/CMOS|hazard|Mealy|Living Device/i);
    expect(width!.narrative + width!.blurb).toMatch(/CMOS|open-drain|tri-state|Living Device/i);
    expect(structure!.narrative + structure!.blurb).toMatch(
      /CMOS|tri-state|hazard|Mealy|Living Device/i,
    );
    expect(pipeline!.narrative + pipeline!.blurb).toMatch(/CMOS|predict|bus|Living Device/i);
    expect(rv32i!.capsuleIds).toContain("sf.branch-predict");

    const soft = supportFaqItems("en").find((x) => x.id === "softlock")!;
    expect(soft.a).toMatch(/CMOS|tri-state|open-drain|hazard|Mealy|predict/i);
    expect(soft.a).toMatch(/^Law:/);
  });
});
