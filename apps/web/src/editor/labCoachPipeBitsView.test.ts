import { describe, expect, it } from "vitest";
import {
  labCoachBitChipClass,
  labCoachBitsBin,
  labCoachBitsSigned,
  labCoachBitsTitle,
  labCoachBitsUnsigned,
  labCoachCpiLabel,
  labCoachMsbAttr,
  labCoachPipeHeading,
  labCoachStageCellLabel,
  labCoachStageChipClass,
} from "./labCoachPipeBitsView";

describe("lab coach pipe/bits leftovers", () => {
  it("keeps pipe heading, CPI/stage chips, and bits labels", () => {
    expect(labCoachPipeHeading("Pipe", "RAW")).toBe("Pipe · RAW");
    expect(labCoachCpiLabel(1.5)).toBe("CPI 1.5");
    expect(labCoachStageChipClass(true)).toContain("cs-chip--warn");
    expect(labCoachStageCellLabel("EX", "add")).toBe("EX:add");
    expect(labCoachBitsTitle(undefined)).toBe("Bits");
    expect(labCoachBitsUnsigned(3)).toBe("u=3");
    expect(labCoachBitsSigned(-1)).toBe("s=-1");
    expect(labCoachBitsBin("01")).toBe("b01");
    expect(labCoachMsbAttr(0)).toBe("1");
    expect(labCoachBitChipClass(0)).toContain("cs-chip--warn");
  });
});
