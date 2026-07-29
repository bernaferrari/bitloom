import { describe, expect, it } from "vitest";
import { pathCopy, difficultyCopy } from "./pathCopy";
import { localizeFactoryScore } from "./factoryScoreCopy";
import { ARCHITECTURE_PATHS, PATH_DIFFICULTIES } from "./campaignPaths";
import type { FactoryScore } from "./foundryFloor";

describe("path pick + factory score name Living Device", () => {
  it("architecture paths, difficulties, and factory blurbs point at Living Device", () => {
    for (const p of ARCHITECTURE_PATHS) {
      expect(p.blurb, p.id).toMatch(/Living Device/i);
      expect(pathCopy(p.id, "en", p).blurb, p.id).toMatch(/Living Device/i);
      expect(pathCopy(p.id, "pt-BR", p).blurb, p.id).toMatch(/Dispositivo Vivo/i);
    }
    for (const d of PATH_DIFFICULTIES) {
      expect(d.blurb, d.id).toMatch(/Living Device/i);
      expect(difficultyCopy(d.id, "en", d).blurb, d.id).toMatch(/Living Device/i);
      expect(difficultyCopy(d.id, "pt-BR", d).blurb, d.id).toMatch(/Dispositivo Vivo/i);
    }
    const sample: FactoryScore = {
      total: 40,
      area: 1,
      delay: 1,
      reuse: 1,
      hierarchy: 1,
      clears: 1,
      capacity: 0,
      label: "Workbench",
      blurb: "Clear jobs. Make Chip what repeats. Beat your ghost on Living Device.",
    };
    expect(localizeFactoryScore(sample, "en").blurb).toMatch(/Living Device/i);
    expect(localizeFactoryScore(sample, "pt-BR").blurb).toMatch(/Dispositivo Vivo|Make Chip/i);
  });
});
