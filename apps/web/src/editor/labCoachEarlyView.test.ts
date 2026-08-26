import { describe, expect, it } from "vitest";
import {
  labCoachChipOn,
  labCoachCmosTitle,
  labCoachCoveredLabel,
  labCoachFetLabel,
  labCoachHasGroups,
  labCoachKmapCellValue,
  labCoachKmapGroupLabel,
  labCoachKmapSop,
  labCoachKmapTitle,
  labCoachNmhLabel,
  labCoachNmlLabel,
  labCoachNmosChip,
  labCoachPmosChip,
  labCoachRegionIn,
  labCoachRegionOut,
  labCoachVinSelected,
  labCoachVinLabel,
  labCoachVoutLabel,
  labCoachYLogic,
} from "./labCoachEarlyView";

describe("lab coach early leftovers", () => {
  it("keeps kmap/cmos titles, SOP fallback, FET labels, and chip-on class", () => {
    expect(labCoachKmapSop(undefined)).toBe("SOP?");
    expect(labCoachKmapSop("A+B")).toBe("A+B");
    expect(labCoachKmapTitle(undefined)).toBe("K-map");
    expect(labCoachKmapTitle("Cover")).toBe("Cover");
    expect(labCoachCmosTitle(undefined)).toBe("CMOS INV · levels");
    expect(labCoachFetLabel(true)).toBe("ON");
    expect(labCoachFetLabel(false)).toBe("off");
    expect(labCoachKmapCellValue(true)).toBe("1");
    expect(labCoachChipOn(true)).toContain("cs-chip--on");
    expect(labCoachChipOn(false)).not.toContain("cs-chip--on");
    expect(labCoachCoveredLabel()).toBe("covered");
    expect(labCoachKmapGroupLabel("A", 2)).toBe("A (2)");
    expect(labCoachHasGroups(0)).toBe(false);
    expect(labCoachYLogic(1)).toBe("Y=1");
    expect(labCoachVinLabel("0.5")).toBe("Vin 0.5");
    expect(labCoachVoutLabel("1.8")).toBe("Vout 1.8");
    expect(labCoachRegionIn("sat")).toBe("in:sat");
    expect(labCoachRegionOut("lin")).toBe("out:lin");
    expect(labCoachNmlLabel(0.4)).toBe("NML 0.4");
    expect(labCoachNmhLabel(0.5)).toBe("NMH 0.5");
    expect(labCoachPmosChip("ON")).toBe("P ON");
    expect(labCoachNmosChip("off")).toBe("N off");
    expect(labCoachVinSelected(0.5, 0.5)).toBe(true);
  });
});
