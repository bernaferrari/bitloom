import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { CURRICULUM_STAGES, nextLabPathStep } from "./curriculumStages";
import { isKMapCoachMission } from "./kmapCoach";
import { seedForMissionId } from "./missionSeed";
import { notTipForMission } from "./notTip";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";
import { livingLabsForWeakDomains } from "./domainLivingLabs";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

describe("living OR-cover before K-map desk (MIT boolean pedagogy)", () => {
  it("wires Y = A ∨ B then opens static K-map grouping", () => {
    const st = CURRICULUM_STAGES.find((s) => s.id === "boolean")!;
    expect(st.labPath).toEqual([
      "sf.alu-or",
      "sf.or-cover",
      "sf.kmap2",
      "sf.pla-sop",
      "sf.pri-enc",
      "sf.dec24",
      "sf.rom-lut",
      "sf.cmp-gt",
      "sf.fp-order",
      "sf.shift2",
    ]);
    expect(st.requiredIds).toContain("sf.or-cover");
    expect(
      nextLabPathStep([...CERTIFICATION_CAPSULE_IDS, "sf.alu-or"], "sf.alu-or"),
    ).toBe("sf.or-cover");
    expect(
      nextLabPathStep(
        [...CERTIFICATION_CAPSULE_IDS, "sf.alu-or", "sf.or-cover"],
        "sf.or-cover",
      ),
    ).toBe("sf.kmap2");

    const cap = SIGNAL_FOUNDRY.find((c) => c.id === "sf.or-cover")!;
    expect(cap.scaffold).toBe("living");
    expect(cap.domainId).toBe("boolean_algebra");
    expect(cap.goal).toMatch(/A|B|∨|OR/i);
    expect(`${cap.desire} ${cap.blurb}`).toMatch(/Living Device/i);
    expect(cap.rows.filter((r) => r.out.Y === "1")).toHaveLength(3);
    expect(seedForMissionId("sf.or-cover")).toBe("or-cover");
    expect(isKMapCoachMission("sf.or-cover")).toBe(true);
    expect(cap.relatedIds).toContain("sf.kmap2");

    const kmap = SIGNAL_FOUNDRY.find((c) => c.id === "sf.kmap2")!;
    expect(kmap.relatedIds).toContain("sf.or-cover");

    const firstLab = livingLabsForWeakDomains(["boolean_algebra"])[0];
    expect(firstLab).toBeTruthy();
    expect(firstLab!.missionId).toBe("sf.or-cover");
    expect(notTipForMission("sf.or-cover", "en")?.blurb).toMatch(/Living Device|K-map/i);
    expect(notTipForMission("sf.or-cover", "pt-BR")?.blurb).toMatch(/Dispositivo Vivo|K-map/i);

    const seeds = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), "../editor/starterSeeds.ts"),
      "utf8",
    );
    expect(seeds).toMatch(/or-cover/);
    expect(seeds).toMatch(/Y = A/);
    expect(seeds).toMatch(/Living Device/);
  });
});
