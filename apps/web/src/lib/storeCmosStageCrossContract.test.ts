import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CURRICULUM_STAGES } from "./curriculumStages";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq"

describe("store CMOS pitch + stage narrative cross-links", () => {
  it("Steam About names CMOS specialty; stages keep Living Device electives coherent", () => {
    const root = join(__dirname, "../../../..");
    const en = readFileSync(join(root, "apps/desktop/steam/STORE_PAGE.md"), "utf8");
    const pt = readFileSync(join(root, "apps/desktop/steam/STORE_PAGE.pt-BR.md"), "utf8");
    const about = en.split("## About this game")[1]?.split("## ")[0] || "";
    expect(about).toMatch(/CMOS/i);
    expect(about).toMatch(/hazard|tri-state|Mealy|branch-predict|specialty/i);
    expect(about).toMatch(/Living Device|lamps still decide/i);
    expect(pt).toMatch(/CMOS/i);
    expect(pt).toMatch(/hazard|tri-state|Mealy|preditor|especialidade/i);

    const by = Object.fromEntries(CURRICULUM_STAGES.map((s) => [s.id, s]));
    expect(by.boolean.capsuleIds).toEqual(expect.arrayContaining(["sf.cmos-inv", "sf.static-hazard"]));
    expect(by.sequential.narrative + by.sequential.blurb).toMatch(/CMOS|hazard|Mealy|Living Device/i);
    expect(by.width.narrative + by.width.blurb).toMatch(/CMOS|open-drain|tri-state|Living Device/i);
    expect(by.structure.narrative + by.structure.blurb).toMatch(/CMOS|tri-state|hazard|Mealy|Living Device/i);
    expect(by.pipeline.narrative + by.pipeline.blurb).toMatch(/CMOS|predict|bus|Living Device/i);
    expect(by.rv32i_build.capsuleIds).toContain("sf.branch-predict");

    const soft = supportFaqItems("en").find((x) => x.id === "softlock")!;
    expect(soft.a).toMatch(/CMOS|tri-state|open-drain|hazard|Mealy|predict/i);
    expect(soft.a).toMatch(/^Law:/);
  });
});
