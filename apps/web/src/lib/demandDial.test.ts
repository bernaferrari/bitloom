import { describe, expect, it } from "vitest";
import {
  demandLevels,
  demandMet,
  demandProfile,
  easeDemand,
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
  });
});
