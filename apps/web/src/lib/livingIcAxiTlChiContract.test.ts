import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { seedForMissionId } from "./missionSeed";
import { achievementsForMission } from "./achievements";
import { specialtyElectiveIdsForDomain, livingLabsForWeakDomains } from "./domainLivingLabs";
import { notTipForMission } from "./notTip";
import { coachTitleLabel } from "./coachCta";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const IDS = [
  "sf.axi-b",
  "sf.axi-r",
  "sf.axi-ex",
  "sf.tl-c",
  "sf.chi-snp",
  "sf.noc-vc",
  "sf.id-cam",
  "sf.wrap-b",
] as const;
const SEEDS: [string, string][] = [
  ["sf.axi-b", "axi-b"],
  ["sf.axi-r", "axi-r"],
  ["sf.axi-ex", "axi-ex"],
  ["sf.tl-c", "tl-c"],
  ["sf.chi-snp", "chi-snp"],
  ["sf.noc-vc", "noc-vc"],
  ["sf.id-cam", "id-cam"],
  ["sf.wrap-b", "wrap-b"],
];

describe("living interconnect AXI/TL/CHI densify", () => {
  it("thickens AXI B/R/exclusive, TileLink C, CHI snoop, NoC VC, ID-CAM, WRAP without weak-head drift", () => {
    expect(SIGNAL_FOUNDRY.every((c) => c && c.id)).toBe(true);
    for (const id of IDS) {
      const cap = SIGNAL_FOUNDRY.find((c) => c.id === id)!;
      expect(cap, id).toBeTruthy();
      expect(cap.scaffold, id).toBe("living");
      expect(cap.kind, id).toBe("commission");
      expect(cap.domainId, id).toBe("interconnect");
      expect(cap.goal, id).toMatch(/^Law:/);
      expect(cap.rows.length, id).toBeGreaterThanOrEqual(3);
      expect(notTipForMission(id, "en")?.blurb, id).toMatch(/Living Device/);
      expect(notTipForMission(id, "pt-BR")?.blurb, id).toMatch(/Dispositivo Vivo/);
      expect(coachTitleLabel(id, "en").length, id).toBeGreaterThan(3);
      expect(achievementsForMission(id)).toEqual(
        expect.arrayContaining(["handshake_pro", "path_walker"]),
      );
    }
    for (const [id, seed] of SEEDS) {
      expect(seedForMissionId(id), id).toBe(seed);
    }

    expect(livingLabsForWeakDomains(["interconnect"], 1)[0]?.missionId).toMatch(
      /ready-valid|valid-stall|beat-two|skid/,
    );
    expect(livingLabsForWeakDomains(["boolean_algebra"], 1)[0]?.missionId).toBe("sf.or-cover");

    expect(specialtyElectiveIdsForDomain("interconnect")).toEqual(
      expect.arrayContaining([
        "sf.axi-b",
        "sf.axi-r",
        "sf.axi-ex",
        "sf.tl-c",
        "sf.chi-snp",
        "sf.noc-vc",
        "sf.id-cam",
        "sf.wrap-b",
      ]),
    );

    const icLiving = SIGNAL_FOUNDRY.filter(
      (c) => c.domainId === "interconnect" && c.scaffold === "living",
    );
    expect(icLiving.length).toBeGreaterThanOrEqual(78);

    const living = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "living").length;
    const blue = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "blueprint").length;
    expect(living / blue).toBeGreaterThan(2.95);

    const quiz = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    for (const bank of [
      "path.axi_b",
      "path.axi_r",
      "path.axi_ex",
      "path.tl_c",
      "path.chi_snp",
      "path.noc_vc",
      "path.id_cam",
      "path.wrap_b",
    ]) {
      expect(quiz, bank).toMatch(new RegExp(`bankId:\\s*"${bank}"`));
    }

    const seedsSrc = readFileSync(join(__dirname, "../editor/starterSeeds.ts"), "utf8");
    for (const [, seed] of SEEDS) {
      expect(seedsSrc).toMatch(new RegExp(`kind === "${seed}"`));
    }
  });
});
