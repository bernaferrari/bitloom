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
  "sf.tri-read",
  "sf.maj3",
  "sf.wired-or",
  "sf.debounce2",
  "sf.jk-tog",
  "sf.sr-hold",
  "sf.uart-bit",
] as const;
const SEEDS: [string, string][] = [
  ["sf.tri-read", "tri-read"],
  ["sf.maj3", "maj3"],
  ["sf.wired-or", "wired-or"],
  ["sf.debounce2", "debounce2"],
  ["sf.jk-tog", "jk-tog"],
  ["sf.sr-hold", "sr-hold"],
  ["sf.uart-bit", "uart-bit"],
];
const BANKS = [
  "path.tri_read",
  "path.maj3",
  "path.wired_or",
  "path.debounce2",
  "path.jk_tog",
  "path.sr_hold",
  "path.uart_bit",
] as const;

describe("living tri/maj/debounce/jk/uart densify", () => {
  it("thickens digital_abstraction + latch/UART without breaking weak heads", () => {
    expect(SIGNAL_FOUNDRY.every((c) => c && c.id)).toBe(true);
    for (const id of IDS) {
      const cap = SIGNAL_FOUNDRY.find((c) => c.id === id)!;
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

    const abs = livingLabsForWeakDomains(["digital_abstraction"], 8).map((l) => l.missionId);
    expect(abs.some((id) => /tri-read|maj3|wired|debounce|od-and|parity|glitch/.test(id))).toBe(true);
    expect(livingLabsForWeakDomains(["boolean_algebra"], 1)[0]?.missionId).toBe("sf.or-cover");
    expect(livingLabsForWeakDomains(["sequential_timing"], 1)[0]?.missionId).toMatch(
      /setup-live|two-ff|edge-rise|reg-hold/,
    );

    expect(specialtyElectiveIdsForDomain("digital_abstraction")).toEqual(
      expect.arrayContaining(["sf.tri-read", "sf.maj3", "sf.wired-or", "sf.debounce2"]),
    );
    expect(specialtyElectiveIdsForDomain("fsm")).toEqual(
      expect.arrayContaining(["sf.jk-tog", "sf.sr-hold"]),
    );
    expect(specialtyElectiveIdsForDomain("sequential_timing")).toEqual(
      expect.arrayContaining(["sf.uart-bit"]),
    );

    const absLiving = SIGNAL_FOUNDRY.filter(
      (c) => c.domainId === "digital_abstraction" && c.scaffold === "living",
    );
    expect(absLiving.length).toBeGreaterThanOrEqual(8);

    const living = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "living").length;
    const blue = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "blueprint").length;
    expect(living / blue).toBeGreaterThan(0.75);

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
