import { describe, expect, it } from "vitest";
import { localizeFactoryScore } from "./factoryScoreCopy";
import type { FactoryScore } from "./foundryFloor";

const base: FactoryScore = {
  total: 10,
  area: 1,
  delay: 1,
  reuse: 1,
  hierarchy: 1,
  clears: 0,
      capacity: 0,
  label: "Workbench",
  blurb: "Clear jobs. Make Chip what repeats. Beat your ghost.",
};

describe("factory score PT ghost/warm", () => {
  it("glosses ghost and avoids bare quente inventory", () => {
    const a = localizeFactoryScore(base, "pt-BR");
    expect(a.blurb.toLowerCase()).toMatch(/fantasma/);
    expect(a.blurb).toMatch(/ghost/i);
    const b = localizeFactoryScore(
      {
        ...base,
        label: "Pilot shop",
        blurb: "You're sealing under pressure. Keep the chip inventory warm.",
      },
      "pt-BR",
    );
    expect(b.blurb.toLowerCase()).toMatch(/fluxo|inventário/);
    expect(b.blurb.toLowerCase()).not.toMatch(/quente/);
    expect(b.label.toLowerCase()).toMatch(/oficina|piloto/);
  });
});
