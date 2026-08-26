import { describe, expect, it } from "vitest";
import {
  labCoachChipOn,
  labCoachJkArmPins,
  labCoachJkQPlus,
  labCoachPinLabel,
  labCoachPriBothInputs,
  labCoachPriBothNote,
  labCoachPriRow,
  labCoachPriRowKey,
  labCoachPriV,
  labCoachPriY,
  labCoachSrForce11Note,
  labCoachSrForce11Pins,
  labCoachSrHoldPins,
  labCoachSrIllegal,
  labCoachSrQLabel,
  labCoachSrQbLabel,
  labCoachSrResetPins,
  labCoachSrSetPins,
  labCoachToggleBit,
} from "./labCoachMutexSrView";

describe("lab coach mutex/SR leftovers", () => {
  it("keeps pri labels, SR illegal/force notes, and JK bit toggle", () => {
    expect(labCoachPriY(1, 0)).toBe("Y=10");
    expect(labCoachPriV(1)).toBe("V=1");
    expect(labCoachPriRowKey(1, 0)).toBe("10");
    expect(labCoachPriRow({ a: 1, b: 0, y1: 1, y0: 0, v: 1 })).toBe("AB=10 → Y10 V1");
    expect(labCoachPriBothNote()).toContain("A still wins");
    expect(labCoachChipOn(true)).toContain("cs-chip--on");
    expect(labCoachSrQLabel(1)).toBe("Q=1");
    expect(labCoachSrQbLabel(0)).toBe("Qb=0");
    expect(labCoachSrIllegal("illegal")).toBe(true);
    expect(labCoachSrForce11Note()).toContain("S=R=1");
    expect(labCoachJkQPlus(0)).toBe("Q+=0");
    expect(labCoachToggleBit(1)).toBe(0);
    expect(labCoachToggleBit(0)).toBe(1);
    expect(labCoachPinLabel("S", 1)).toBe("S=1");
    expect(labCoachPriBothInputs()).toEqual({ a: 1, b: 1 });
    expect(labCoachSrSetPins()).toEqual({ s: 1, r: 0 });
    expect(labCoachSrResetPins()).toEqual({ s: 0, r: 1 });
    expect(labCoachSrHoldPins()).toEqual({ s: 0, r: 0 });
    expect(labCoachSrForce11Pins()).toEqual({ s: 1, r: 1 });
    expect(labCoachJkArmPins()).toEqual({ j: 1, k: 1 });
  });
});
