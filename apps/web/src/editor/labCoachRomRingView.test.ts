import { describe, expect, it } from "vitest";
import {
  labCoachChipOn,
  labCoachIsShiftMode,
  labCoachPinLabel,
  labCoachRingBitLabel,
  labCoachRomCellLabel,
  labCoachRomLutNote,
  labCoachRomY,
  labCoachToggleBit,
} from "./labCoachRomRingView";

describe("lab coach ROM/ring leftovers", () => {
  it("keeps ROM labels, LUT note, pin/bit labels, and shift-mode check", () => {
    expect(labCoachRomY(1)).toBe("Y=1");
    expect(labCoachRomCellLabel("01", 0)).toBe("01→0");
    expect(labCoachRomLutNote("toggled {addr}", "10")).toBe("toggled 10");
    expect(labCoachChipOn(true)).toContain("cs-chip--on");
    expect(labCoachToggleBit(1)).toBe(0);
    expect(labCoachPinLabel("A", 1)).toBe("A=1");
    expect(labCoachRingBitLabel(2, 1)).toBe("Q2=1");
    expect(labCoachIsShiftMode("shift")).toBe(true);
    expect(labCoachIsShiftMode("rotate")).toBe(false);
  });
});
