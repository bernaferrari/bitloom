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
  "sf.ld-use",
  "sf.fwd-m",
  "sf.br-mis",
  "sf.btb-ms",
  "sf.rob-rt",
  "sf.iq-fl",
  "sf.lsq-o",
  "sf.d-en",
] as const;
const SEEDS: [string, string][] = [
  ["sf.ld-use", "ld-use"],
  ["sf.fwd-m", "fwd-m"],
  ["sf.br-mis", "br-mis"],
  ["sf.btb-ms", "btb-ms"],
  ["sf.rob-rt", "rob-rt"],
  ["sf.iq-fl", "iq-fl"],
  ["sf.lsq-o", "lsq-o"],
  ["sf.d-en", "d-en"],
];
const BANKS = [
  "path.ld_use",
  "path.fwd_m",
  "path.br_mis",
  "path.btb_ms",
  "path.rob_rt",
  "path.iq_fl",
  "path.lsq_o",
  "path.d_en",
] as const;

describe("living micro pipe/ROB densify", () => {
  it("thickens load-use MEM-fwd branch-mis BTB-miss ROB IQ LSQ D-enable without breaking weak heads", () => {
    expect(SIGNAL_FOUNDRY.every((c) => c && c.id)).toBe(true);
    for (const id of IDS) {
      const cap = SIGNAL_FOUNDRY.find((c) => c.id === id)!;
      expect(cap, id).toBeTruthy();
      expect(cap.scaffold, id).toBe("living");
      expect(cap.kind, id).toBe("commission");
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
      /wb-mux|hazard|fwd|kill|raw|waw|flush|stall|alu|branch|rob|byp|pred|btb|ras|st-buf|csa|ld-use/,
    );
    expect(livingLabsForWeakDomains(["fsm"], 1)[0]?.missionId).toMatch(
      /fsm-toggle|seq-10|traffic|mutex|edge|moore|mealy|onehot|jk|sr|johnson|gray|bin|therm|d-en/,
    );

    expect(specialtyElectiveIdsForDomain("microarchitecture")).toEqual(
      expect.arrayContaining([
        "sf.ld-use",
        "sf.fwd-m",
        "sf.br-mis",
        "sf.btb-ms",
        "sf.rob-rt",
        "sf.iq-fl",
        "sf.lsq-o",
      ]),
    );
    expect(specialtyElectiveIdsForDomain("fsm")).toEqual(
      expect.arrayContaining(["sf.d-en"]),
    );

    const microLiving = SIGNAL_FOUNDRY.filter(
      (c) => c.domainId === "microarchitecture" && c.scaffold === "living",
    );
    expect(microLiving.length).toBeGreaterThanOrEqual(34);
    const fsmLiving = SIGNAL_FOUNDRY.filter(
      (c) => c.domainId === "fsm" && c.scaffold === "living",
    );
    expect(fsmLiving.length).toBeGreaterThanOrEqual(14);

    const living = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "living").length;
    const blue = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "blueprint").length;
    expect(living / blue).toBeGreaterThan(1.9);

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
  });
});
