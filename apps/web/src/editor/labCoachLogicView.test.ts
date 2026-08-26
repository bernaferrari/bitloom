import { describe, expect, it } from "vitest";
import {
  labCoachBitFlipNote,
  labCoachBoolBit,
  labCoachChipOn,
  labCoachFlagAttr,
  labCoachGrayTitle,
  labCoachHasFlips,
  labCoachIndexLabel,
  labCoachMajRowKey,
  labCoachMajRowLabel,
  labCoachMajSop,
  labCoachMajTermLabel,
  labCoachMajTitle,
  labCoachPinLabel,
} from "./labCoachLogicView";

describe("lab coach logic leftovers", () => {
  it("keeps gray/meta/majority labels and chip attrs", () => {
    expect(labCoachFlagAttr(true)).toBe("1");
    expect(labCoachGrayTitle(undefined)).toBe("Gray");
    expect(labCoachIndexLabel(3)).toBe("n=3");
    expect(labCoachChipOn(true)).toContain("cs-chip--on");
    expect(labCoachHasFlips([1])).toBe(true);
    expect(labCoachPinLabel("FF1", 1)).toBe("FF1=1");
    expect(labCoachBoolBit(false)).toBe(0);
    expect(labCoachMajTitle(undefined)).toBe("Majority");
    expect(labCoachMajSop(undefined)).toBe("AB+AC+BC");
    expect(labCoachMajTermLabel("AB", true)).toBe("AB·ON");
    expect(labCoachMajRowKey({ a: 1, b: 0, c: 1 })).toBe("101");
    expect(labCoachMajRowLabel({ a: 1, b: 0, c: 1, y: 1 })).toBe("101→1");
    expect(labCoachBitFlipNote("flipped {bit}", "a")).toBe("flipped A");
  });
});
