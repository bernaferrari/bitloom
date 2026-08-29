import { describe, expect, it } from "vitest";
import { CURRICULUM_STAGES } from "./curriculumStages";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";
import { t } from "./i18n";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("cert spine names CMOS; width stage offers bus electives", () => {
  it("home cert spine + climb labs + width capsules + AI specialty CMOS", () => {
    expect([...CERTIFICATION_CAPSULE_IDS]).toEqual(
      expect.arrayContaining(["sf.cmos-inv", "sf.voltage", "sf.code-and"]),
    );
    const en = t("home.certSpineBlurb", "en");
    const pt = t("home.certSpineBlurb", "pt-BR");
    expect(en).toMatch(/^Law:/);
    expect(en).toMatch(/CMOS|half-adder|CODE|valid levels/i);
    expect(pt).toMatch(/^Lei:/);
    expect(pt).toMatch(/CMOS|meio-somador|CODE|Dispositivo Vivo/i);
    expect(t("home.climbLabs", "en")).toMatch(/CMOS|hazard|Mealy|predict/i);
    expect(t("home.syllabusTeaser", "en")).toMatch(/CMOS|hazard|tri-state|Mealy/i);

    const width = CURRICULUM_STAGES.find((s) => s.id === "width")!;
    expect(width.capsuleIds).toEqual(
      expect.arrayContaining(["sf.open-drain", "sf.tri-state", "sf.noise-fanout", "sf.cla-idea"]),
    );
    expect(width.narrative).toMatch(/open-drain|tri-state|noise|fanout|Elective/i);
    expect(width.requiredIds ?? []).not.toContain("sf.tri-state");

    const boolean = CURRICULUM_STAGES.find((s) => s.id === "boolean")!;
    expect(boolean.capsuleIds).toEqual(
      expect.arrayContaining(["sf.cmos-inv", "sf.cmos-nand", "sf.voltage"]),
    );

    const ai = supportFaqItems("en").find((x) => x.id === "ai")!;
    expect(ai.a).toMatch(/CMOS|hazard|tri-state|Mealy|branch-predict/i);
    expect(ai.a).toMatch(/^Law:/);
    expect(supportFaqItems("pt-BR").find((x) => x.id === "ai")!.a).toMatch(
      /CMOS|Mealy|Dispositivo Vivo/i,
    );
  });
});
