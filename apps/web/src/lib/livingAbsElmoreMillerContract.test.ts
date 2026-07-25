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
  "sf.elmore",
  "sf.miller-c",
  "sf.trip-p",
  "sf.fo4",
  "sf.nbud",
  "sf.vil-n",
  "sf.vih-n",
  "sf.vsat",
] as const;
const SEEDS: [string, string][] = [
  ["sf.elmore", "elmore"],
  ["sf.miller-c", "miller"],
  ["sf.trip-p", "trip"],
  ["sf.fo4", "fo4"],
  ["sf.nbud", "nbud"],
  ["sf.vil-n", "viln"],
  ["sf.vih-n", "vihn"],
  ["sf.vsat", "vsat"],
];

describe("living digital_abstraction Elmore/Miller/trip densify", () => {
  it("thickens Elmore, Miller, trip-point, FO4, noise-budget, VIL/VIH-noise, rail-sat without weak-head drift", () => {
    expect(SIGNAL_FOUNDRY.every((c) => c && c.id)).toBe(true);
    for (const id of IDS) {
      const cap = SIGNAL_FOUNDRY.find((c) => c.id === id)!;
      expect(cap, id).toBeTruthy();
      expect(cap.scaffold, id).toBe("living");
      expect(cap.kind, id).toBe("commission");
      expect(cap.domainId, id).toBe("digital_abstraction");
      expect(cap.goal, id).toMatch(/^Law:/);
      expect(cap.rows.length, id).toBeGreaterThanOrEqual(3);
      expect(notTipForMission(id, "en")?.blurb, id).toMatch(/Living Device/);
      expect(notTipForMission(id, "pt-BR")?.blurb, id).toMatch(/Dispositivo Vivo/);
      expect(coachTitleLabel(id, "en").length, id).toBeGreaterThan(3);
      expect(achievementsForMission(id)).toEqual(
        expect.arrayContaining(["layer_walker", "both_agree"]),
      );
    }
    for (const [id, seed] of SEEDS) {
      expect(seedForMissionId(id), id).toBe(seed);
    }

    // Weak-head for digital_abstraction must stay on the preference head family.
    expect(livingLabsForWeakDomains(["digital_abstraction"], 1)[0]?.missionId).toMatch(
      /parity3|glitch-filter|od-and|tri-read|maj3|schmitt|z-det|fanout|debounce|wired-or|parity-even|noise|voltage|tri-state|open-drain|hyst|bod|term|diff|bus-h|noise-l|pull|drv|od-w|bnce|vih|vil|voh|vol/,
    );
    expect(livingLabsForWeakDomains(["boolean_algebra"], 1)[0]?.missionId).toBe("sf.or-cover");

    expect(specialtyElectiveIdsForDomain("digital_abstraction")).toEqual(
      expect.arrayContaining([
        "sf.elmore",
        "sf.miller-c",
        "sf.trip-p",
        "sf.fo4",
        "sf.nbud",
        "sf.vil-n",
        "sf.vih-n",
        "sf.vsat",
      ]),
    );

    const absLiving = SIGNAL_FOUNDRY.filter(
      (c) => c.domainId === "digital_abstraction" && c.scaffold === "living",
    );
    expect(absLiving.length).toBeGreaterThanOrEqual(38);

    const living = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "living").length;
    const blue = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "blueprint").length;
    expect(living / blue).toBeGreaterThan(2.9);


    const quiz = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    for (const bank of [
      "path.elmore",
      "path.miller_c",
      "path.trip_p",
      "path.fo4",
      "path.nbud",
      "path.vil_n",
      "path.vih_n",
      "path.vsat",
    ]) {
      expect(quiz, bank).toMatch(new RegExp(`bankId:\\s*"${bank}"`));
    }

    const seedsSrc = readFileSync(join(__dirname, "../editor/starterSeeds.ts"), "utf8");
    for (const [, seed] of SEEDS) {
      expect(seedsSrc).toMatch(new RegExp(`kind === "${seed}"`));
    }
  });
});
