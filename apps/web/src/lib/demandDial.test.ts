import { describe, expect, it } from "vitest";
import {
  capacityMet,
  classifyDemandBottleneck,
  demandLevels,
  demandMet,
  demandProfile,
  easeDemand,
  estimateBoardCapacity,
  estimatePixelHz,
  raiseDemand,
} from "./demandDial";

describe("demandDial", () => {
  it("raises display demand from lamp to computer tiers", () => {
    expect(demandLevels().length).toBe(6);
    expect(demandProfile(0).tier).toBe("lamp");
    expect(raiseDemand(0).tier).toBe("matrix");
    expect(raiseDemand(4).tier).toBe("computer");
    expect(easeDemand(0).level).toBe(0);
    const consoleTier = demandProfile(4);
    expect(consoleTier.refreshHz).toBe(60);
    expect(demandMet(consoleTier, consoleTier.pixelHz)).toBe(true);
    expect(demandMet(consoleTier, consoleTier.pixelHz - 1)).toBe(false);
    expect(estimatePixelHz(60, 100)).toBe(6000);
    expect(consoleTier.capacityNeed).toBeGreaterThan(demandProfile(0).capacityNeed);
  });

  it("board capacity rewards Make Chip stamps over gate spam", () => {
    const gatesOnly = estimateBoardCapacity({ emitters: 2, sealedChips: 0, gates: 64 });
    const withChips = estimateBoardCapacity({
      emitters: 2,
      sealedChips: 4,
      moduleDefs: 2,
      gates: 8,
    });
    expect(withChips).toBeGreaterThan(gatesOnly);
    expect(capacityMet(demandProfile(0), 1)).toBe(true);
    expect(capacityMet(demandProfile(3), 2)).toBe(false);
  });

  it("classifies bottlenecks without blocking clears", () => {
    const profile = demandProfile(3);
    expect(
      classifyDemandBottleneck({
        profile,
        capacity: 0,
        facts: { emitters: 1, sealedChips: 0 },
        flowingPixels: false,
      }),
    ).toMatch(/emitters|chips/);
    expect(
      classifyDemandBottleneck({
        profile: demandProfile(0),
        capacity: 8,
        facts: { emitters: 4, sealedChips: 2 },
        flowingPixels: true,
      }),
    ).toBe("none");
  });
});
