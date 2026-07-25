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
  "sf.illegal",
  "sf.ebreak",
  "sf.mtval",
  "sf.priv-m",
  "sf.trap-e",
  "sf.irq-t",
  "sf.cause-x",
  "sf.vect",
] as const;
const SEEDS: [string, string][] = [
  ["sf.illegal", "illegal"],
  ["sf.ebreak", "ebreak"],
  ["sf.mtval", "mtval"],
  ["sf.priv-m", "priv-m"],
  ["sf.trap-e", "trap-e"],
  ["sf.irq-t", "irq-t"],
  ["sf.cause-x", "cause-x"],
  ["sf.vect", "vect"],
];

describe("living computer_org trap/privilege densify", () => {
  it("thickens illegal/EBREAK/MTVAL/priv-M/trap/IRQ/cause/vectored without breaking weak heads or path ratio", () => {
    expect(SIGNAL_FOUNDRY.every((c) => c && c.id)).toBe(true);
    for (const id of IDS) {
      const cap = SIGNAL_FOUNDRY.find((c) => c.id === id)!;
      expect(cap, id).toBeTruthy();
      expect(cap.scaffold, id).toBe("living");
      expect(cap.kind, id).toBe("commission");
      expect(cap.domainId, id).toBe("computer_org");
      expect(cap.goal, id).toMatch(/^Law:/);
      expect(cap.rows.length, id).toBeGreaterThanOrEqual(3);
      expect(notTipForMission(id, "en")?.blurb, id).toMatch(/Living Device/);
      expect(notTipForMission(id, "pt-BR")?.blurb, id).toMatch(/Dispositivo Vivo/);
      expect(coachTitleLabel(id, "en").length, id).toBeGreaterThan(3);
      expect(achievementsForMission(id)).toEqual(
        expect.arrayContaining(["core_runner", "datapath_cartographer"]),
      );
    }
    for (const [id, seed] of SEEDS) {
      expect(seedForMissionId(id), id).toBe(seed);
    }

    expect(livingLabsForWeakDomains(["boolean_algebra"], 1)[0]?.missionId).toBe("sf.or-cover");
    expect(livingLabsForWeakDomains(["computer_org"], 1)[0]?.missionId).toMatch(
      /^sf\.(pc-inc|zero-detect|imm-mux|bin2gray)$/,
    );

    expect(specialtyElectiveIdsForDomain("computer_org")).toEqual(
      expect.arrayContaining([
        "sf.illegal",
        "sf.ebreak",
        "sf.mtval",
        "sf.priv-m",
        "sf.trap-e",
        "sf.irq-t",
        "sf.cause-x",
        "sf.vect",
      ]),
    );

    const coLiving = SIGNAL_FOUNDRY.filter(
      (c) => c.domainId === "computer_org" && c.scaffold === "living",
    );
    expect(coLiving.length).toBeGreaterThanOrEqual(52);

    const living = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "living").length;
    const blue = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "blueprint").length;
    expect(living / blue).toBeGreaterThan(2.4);

    // No new path.computer_org banks in this wave — co/ba ceiling is already 2.0.
    const quiz = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    for (const bank of [
      "path.illegal",
      "path.ebreak",
      "path.mtval",
      "path.priv_m",
      "path.trap_e",
      "path.irq_t",
      "path.cause_x",
      "path.vect",
    ]) {
      expect(quiz, bank).not.toMatch(new RegExp(`bankId:\\s*"${bank}"`));
    }

    const seedsSrc = readFileSync(join(__dirname, "../editor/starterSeeds.ts"), "utf8");
    for (const [, seed] of SEEDS) {
      expect(seedsSrc).toMatch(new RegExp(`kind === "${seed}"`));
    }
  });
});
