import { describe, expect, it } from "vitest";
import {
  addArithTitle,
  addCompareKind,
  addCompareTitle,
  addMatchPins,
  decodeCostKey,
  isAddArithMode,
  isAddCompareMode,
  isFullAddMode,
  isaHeading,
  labCoachLaneClass,
  labCoachPinLabel,
  labCoachToggleBit,
  muxLaneOn,
  muxPathLabel,
  muxProveNote,
  muxProvePins,
  uopNounKey,
} from "./labCoachAluIoView";

describe("lab coach ALU/IO leftovers", () => {
  it("maps mux path, lanes, and bit toggles", () => {
    expect(muxPathLabel(0)).toBe("A path");
    expect(muxPathLabel(1)).toBe("B path");
    expect(muxLaneOn(0, "A")).toBe(true);
    expect(muxLaneOn(1, "B")).toBe(true);
    expect(muxLaneOn(0, "B")).toBe(false);
    expect(labCoachToggleBit(0)).toBe(1);
  });

  it("classifies add modes and ISA decode/uop copy keys", () => {
    expect(isAddCompareMode("eq")).toBe(true);
    expect(isAddArithMode("full")).toBe(true);
    expect(addCompareKind("eq")).toBe("EQ");
    expect(addCompareKind("gt")).toBe("GT");
    expect(addCompareKind("half")).toBeNull();
    expect(decodeCostKey("low")).toBe("coach.decodeCost.low");
    expect(decodeCostKey("high")).toBe("coach.decodeCost.high");
    expect(decodeCostKey("mid")).toBe("coach.decodeCost.mid");
    expect(uopNounKey(1)).toBe("coach.isa.uop");
    expect(uopNounKey(3)).toBe("coach.isa.uops");
    expect(labCoachPinLabel("Y", 1)).toBe("Y=1");
    expect(labCoachLaneClass(true)).toContain("cs-chip--on");
    expect(muxProvePins()).toEqual({ a: 0, b: 1, s: 0 });
    expect(muxProveNote()).toContain("S=0");
    expect(addMatchPins()).toEqual({ a: 1, b: 1 });
    expect(addCompareTitle("EQ", 1)).toBe("EQ Y=1");
    expect(addArithTitle("ADD", 1, 0)).toBe("ADD S=1 C=0");
    expect(isaHeading("ISA", "add")).toBe("ISA · add");
    expect(isFullAddMode("full")).toBe(true);
  });
});
