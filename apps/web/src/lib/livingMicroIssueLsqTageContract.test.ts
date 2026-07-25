import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { seedForMissionId } from "./missionSeed";
import { achievementsForMission } from "./achievements";
import { specialtyElectiveIdsForDomain, livingLabsForWeakDomains } from "./domainLivingLabs";
import { notTipForMission } from "./notTip";
import { coachTitleLabel } from "./coachCta";
import { quizPromptCoverageIds, quizPromptCopy } from "./quizCopy";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const IDS = [
  "sf.tage",
  "sf.btb-u",
  "sf.iss-p",
  "sf.alu-i",
  "sf.mem-i",
  "sf.lsq-l",
  "sf.lsq-s",
  "sf.ras-m",
] as const;
const SEEDS: [string, string][] = [
  ["sf.tage", "tage"],
  ["sf.btb-u", "btb-u"],
  ["sf.iss-p", "iss-p"],
  ["sf.alu-i", "alu-i"],
  ["sf.mem-i", "mem-i"],
  ["sf.lsq-l", "lsq-l"],
  ["sf.lsq-s", "lsq-s"],
  ["sf.ras-m", "ras-m"],
];
const BANKS = ["path.tage", "path.iss_p", "path.lsq_l", "path.ras_m"] as const;

describe("living micro issue/LSQ/TAGE densify", () => {
  it("thickens TAGE, BTB update, issue ports, LSQ ld/st, RAS-mis without breaking weak heads or ma/ba", () => {
    expect(SIGNAL_FOUNDRY.every((c) => c && c.id)).toBe(true);
    for (const id of IDS) {
      const cap = SIGNAL_FOUNDRY.find((c) => c.id === id)!;
      expect(cap, id).toBeTruthy();
      expect(cap.scaffold, id).toBe("living");
      expect(cap.kind, id).toBe("commission");
      expect(cap.domainId, id).toBe("microarchitecture");
      expect(cap.goal, id).toMatch(/^Law:/);
      expect(cap.rows.length, id).toBeGreaterThanOrEqual(3);
      expect(notTipForMission(id, "en")?.blurb, id).toMatch(/Living Device/);
      expect(notTipForMission(id, "pt-BR")?.blurb, id).toMatch(/Dispositivo Vivo/);
      expect(coachTitleLabel(id, "en").length, id).toBeGreaterThan(3);
      expect(achievementsForMission(id).length, id).toBeGreaterThan(0);
    }
    for (const [id, seed] of SEEDS) {
      expect(seedForMissionId(id), id).toBe(seed);
    }

    expect(livingLabsForWeakDomains(["boolean_algebra"], 1)[0]?.missionId).toBe("sf.or-cover");
    expect(livingLabsForWeakDomains(["microarchitecture"], 1)[0]?.missionId).toMatch(
      /wb-mux|hazard-or|fwd-ab|kill-f|haz-raw/,
    );

    expect(specialtyElectiveIdsForDomain("microarchitecture")).toEqual(
      expect.arrayContaining([
        "sf.tage",
        "sf.btb-u",
        "sf.iss-p",
        "sf.alu-i",
        "sf.mem-i",
        "sf.lsq-l",
        "sf.lsq-s",
        "sf.ras-m",
      ]),
    );

    const maLiving = SIGNAL_FOUNDRY.filter(
      (c) => c.domainId === "microarchitecture" && c.scaffold === "living",
    );
    expect(maLiving.length).toBeGreaterThanOrEqual(50);

    const living = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "living").length;
    const blue = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "blueprint").length;
    expect(living / blue).toBeGreaterThan(2.5);

    const seedsSrc = readFileSync(join(__dirname, "../editor/starterSeeds.ts"), "utf8");
    for (const [, seed] of SEEDS) {
      expect(seedsSrc).toMatch(new RegExp(`kind === "${seed}"`));
    }
    const quiz = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    const cov = new Set(quizPromptCoverageIds());
    for (const bank of BANKS) {
      expect(quiz, bank).toMatch(new RegExp(`bankId:\\s*"${bank}"`));
      expect(cov.has(bank), bank).toBe(true);
      expect(quizPromptCopy({ bankId: bank, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    // Limited path densify — full set of 8 would still be OK, but we only shipped 4.
    for (const bank of ["path.btb_u", "path.alu_i", "path.mem_i", "path.lsq_s"]) {
      expect(quiz, bank).not.toMatch(new RegExp(`bankId:\\s*"${bank}"`));
    }
  });
});
