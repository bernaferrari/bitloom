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
  "sf.lsq2",
  "sf.stq2",
  "sf.byp3",
  "sf.raw3",
  "sf.fwd2",
  "sf.rob2",
  "sf.iq2",
  "sf.wake4",
] as const;
const SEEDS: [string, string][] = [
  ["sf.lsq2", "lsq2"],
  ["sf.stq2", "stq2"],
  ["sf.byp3", "byp3"],
  ["sf.raw3", "raw3"],
  ["sf.fwd2", "fwd2"],
  ["sf.rob2", "rob2"],
  ["sf.iq2", "iq2"],
  ["sf.wake4", "wake4"],
];

describe("living micro LSQ/STQ/bypass/RAW densify", () => {
  it("thickens LSQ, STQ, bypass, RAW, forward, ROB, IQ, wake without weak-head drift", () => {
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
      expect(achievementsForMission(id)).toEqual(
        expect.arrayContaining(["first_light", "both_agree"]),
      );
      const keys = cap.blueprint?.keyPhrases ?? [];
      expect(new Set(keys.map((k) => k.toLowerCase())).size, id).toBe(keys.length);
      expect(keys.length, id).toBeGreaterThanOrEqual(7);
    }
    for (const [id, seed] of SEEDS) {
      expect(seedForMissionId(id), id).toBe(seed);
    }

    const head =
      livingLabsForWeakDomains(["microarchitecture"], 1)[0]?.missionId ?? "";
    expect(head).toMatch(
      /wb-mux|hazard-or|fwd-ab|kill-f|haz-raw|wb|pred|btb|hazard|fwd|kill|flush|stall|ras|ren|free|iss|cmmt|sqsh|lsq|stq|byp|raw|rob|iq|wake/,
    );
    expect(livingLabsForWeakDomains(["boolean_algebra"], 1)[0]?.missionId).toBe(
      "sf.or-cover",
    );

    expect(specialtyElectiveIdsForDomain("microarchitecture")).toEqual(
      expect.arrayContaining([
        "sf.lsq2",
        "sf.stq2",
        "sf.byp3",
        "sf.raw3",
        "sf.fwd2",
        "sf.rob2",
        "sf.iq2",
        "sf.wake4",
      ]),
    );

    const maLiving = SIGNAL_FOUNDRY.filter(
      (c) => c.domainId === "microarchitecture" && c.scaffold === "living",
    );
    expect(maLiving.length).toBeGreaterThanOrEqual(154);

    const living = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "living").length;
    const blue = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "blueprint").length;
    expect(living / blue).toBeGreaterThan(3.55);

    const quiz = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    for (const bank of [
      "path.lsq2",
      "path.stq2",
      "path.byp3",
      "path.raw3",
      "path.fwd2",
      "path.rob2",
      "path.iq2",
      "path.wake4",
    ]) {
      expect(quiz, bank).not.toMatch(new RegExp("bankId:\\s*\"" + bank + "\""));
    }

    const ba = (quiz.match(/domainId:\s*"boolean_algebra"/g) || []).length;
    const ma = (quiz.match(/domainId:\s*"microarchitecture"/g) || []).length;
    const fsm = (quiz.match(/domainId:\s*"fsm"/g) || []).length;
    const org = (quiz.match(/domainId:\s*"computer_org"/g) || []).length;
    const ic = (quiz.match(/domainId:\s*"interconnect"/g) || []).length;
    const mem = (quiz.match(/domainId:\s*"memory_systems"/g) || []).length;
    const abs = (quiz.match(/domainId:\s*"digital_abstraction"/g) || []).length;
    const comb = (quiz.match(/domainId:\s*"combinational_hdl"/g) || []).length;
    const seq = (quiz.match(/domainId:\s*"sequential_timing"/g) || []).length;
    expect(ma / Math.max(1, ba)).toBeLessThanOrEqual(1.75);
    expect(ma / Math.max(1, fsm)).toBeLessThan(1.75);
    expect(org / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(ic / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(mem / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(abs / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(comb / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(seq / Math.max(1, ba)).toBeLessThanOrEqual(2.0);

    const seedsSrc = readFileSync(join(__dirname, "../editor/starterSeeds.ts"), "utf8");
    for (const [, seed] of SEEDS) {
      expect(seedsSrc).toMatch(new RegExp(`kind === "${seed}"`));
    }
    expect(seedsSrc).toMatch(/kind === "fwd2"[\s\S]{0,500}C-OR/);
  });
});
