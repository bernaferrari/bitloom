import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { seedForMissionId } from "./missionSeed";
import { achievementsForMission } from "./achievements";
import { specialtyElectiveIdsForDomain } from "./domainLivingLabs";
import { notTipForMission } from "./notTip";
import { coachTitleLabel } from "./coachCta";
import { quizPromptCoverageIds, quizPromptCopy } from "./quizCopy";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const IDS = ["sf.t-ff", "sf.d-latch", "sf.parity3", "sf.majority3"] as const;
const SEEDS = ["t-ff", "d-latch", "parity3", "majority3"] as const;
const BANKS = ["path.t_ff", "path.d_latch", "path.parity3", "path.majority3"] as const;

describe("living fundamentals hands-on (T/D-latch/parity/majority)", () => {
  it("living scaffolds, seeds, electives, path i18n grade", () => {
    expect(SIGNAL_FOUNDRY.every((c) => c && c.id)).toBe(true);
    for (const id of IDS) {
      const cap = SIGNAL_FOUNDRY.find((c) => c.id === id);
      expect(cap, id).toBeTruthy();
      expect(cap!.scaffold, id).toBe("living");
      expect(cap!.kind, id).toBe("commission");
      expect(cap!.goal, id).toMatch(/^Law:/);
      expect(cap!.rows.length, id).toBeGreaterThanOrEqual(4);
      expect(seedForMissionId(id), id).toBeTruthy();
      expect(notTipForMission(id, "en")?.blurb, id).toMatch(/Living Device/);
      expect(notTipForMission(id, "pt-BR")?.blurb, id).toMatch(/Dispositivo Vivo/);
      expect(coachTitleLabel(id, "en").length, id).toBeGreaterThan(3);
      expect(achievementsForMission(id).length, id).toBeGreaterThan(0);
    }
    for (const s of SEEDS) {
      expect(seedForMissionId(`sf.${s}` === "sf.parity3" ? "sf.parity3" : `sf.${s}`)).toBeTruthy();
    }
    expect(seedForMissionId("sf.t-ff")).toBe("t-ff");
    expect(seedForMissionId("sf.d-latch")).toBe("d-latch");
    expect(seedForMissionId("sf.parity3")).toBe("parity3");
    expect(seedForMissionId("sf.majority3")).toBe("majority3");

    expect(specialtyElectiveIdsForDomain("sequential_timing")).toEqual(
      expect.arrayContaining(["sf.t-ff", "sf.d-latch"]),
    );
    expect(specialtyElectiveIdsForDomain("digital_abstraction")).toContain("sf.parity3");
    expect(specialtyElectiveIdsForDomain("boolean_algebra")).toContain("sf.majority3");

    const living = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "living").length;
    const blue = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "blueprint").length;
    expect(living / blue).toBeGreaterThan(0.3);

    const seedsSrc = readFileSync(join(__dirname, "../editor/starterSeeds.ts"), "utf8");
    for (const s of SEEDS) {
      expect(seedsSrc).toMatch(new RegExp(`kind === "${s}"`));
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
