import { describe, expect, it } from "vitest";
import { ARCHITECTURE_PATHS, PATH_DIFFICULTIES } from "./campaignPaths";
import { pathCopy, difficultyCopy } from "./pathCopy";

describe("path + difficulty blurbs keep factory language", () => {
  it("EN difficulties and key paths mention Living Device, Make Chip, or demand", () => {
    for (const d of PATH_DIFFICULTIES) {
      expect(d.blurb.length).toBeGreaterThan(20);
    }
    expect(PATH_DIFFICULTIES.find((d) => d.id === "gentle")!.blurb).toMatch(
      /Living Device|demand/i,
    );
    expect(PATH_DIFFICULTIES.find((d) => d.id === "standard")!.blurb).toMatch(/Make Chip|foundry/i);
    expect(PATH_DIFFICULTIES.find((d) => d.id === "hardline")!.blurb).toMatch(
      /Demand Dial|bottleneck/i,
    );
    expect(ARCHITECTURE_PATHS.find((p) => p.id === "logic_only")!.blurb).toMatch(
      /Living Device|Make Chip/i,
    );
    const gentlePt = difficultyCopy(
      "gentle",
      "pt-BR",
      PATH_DIFFICULTIES.find((d) => d.id === "gentle")!,
    );
    expect(gentlePt.blurb).toMatch(/Dispositivo Vivo|demanda/i);
    const logicPt = pathCopy(
      "logic_only",
      "pt-BR",
      ARCHITECTURE_PATHS.find((p) => p.id === "logic_only")!,
    );
    expect(logicPt.blurb).toMatch(/Dispositivo Vivo|Make Chip/i);
  });
});
