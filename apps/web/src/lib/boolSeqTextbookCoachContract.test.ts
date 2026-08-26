import { describe, expect, it } from "vitest";
import {
  cmpGtTextbookPlan,
  needsCmpGtAssemble,
  needsRomLutAssemble,
  needsSeq10Assemble,
  needsSetupLiveAssemble,
  romLutTextbookPlan,
  seq10TextbookPlan,
  setupLiveTextbookPlan,
} from "./firstHour";

describe("bool/seq living textbook coaches", () => {
  it("cmp-gt builds NOT+AND greater-than", () => {
    const comps = [
      { id: "a", typeId: "C-INPUT", x: 40, y: 100, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 40, y: 200, label: "B" },
      { id: "y", typeId: "C-LED", x: 400, y: 140, label: "Y" },
    ];
    expect(needsCmpGtAssemble("sf.cmp-gt", comps as never, [])).toBe(true);
    const plan = cmpGtTextbookPlan(comps as never)!;
    expect(plan.places.map((p) => p.typeId).sort()).toEqual(["C-AND", "C-NOT"]);
  });

  it("setup-live/reg-hold and seq-10/rom-lut plans assemble", () => {
    const reg = [
      { id: "d", typeId: "C-INPUT", x: 40, y: 100, label: "D" },
      { id: "c", typeId: "C-INPUT", x: 40, y: 200, label: "CLK" },
      { id: "q", typeId: "C-LED", x: 400, y: 140, label: "Q" },
    ];
    expect(needsSetupLiveAssemble("sf.setup-live", reg as never, [])).toBe(true);
    expect(setupLiveTextbookPlan(reg as never)!.places[0]?.typeId).toBe("C-REGISTER");
    const seq = [
      { id: "a", typeId: "C-INPUT", x: 40, y: 100, label: "A" },
      { id: "c", typeId: "C-INPUT", x: 40, y: 200, label: "CLK" },
      { id: "y", typeId: "C-LED", x: 400, y: 140, label: "Y" },
    ];
    expect(needsSeq10Assemble("sf.seq-10", seq as never, [])).toBe(true);
    expect(seq10TextbookPlan(seq as never)!.places.length).toBe(3);
    const rom = [
      { id: "a", typeId: "C-INPUT", x: 40, y: 100, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 40, y: 200, label: "B" },
      { id: "y", typeId: "C-LED", x: 400, y: 140, label: "Y" },
    ];
    expect(needsRomLutAssemble("sf.rom-lut", rom as never, [])).toBe(true);
    expect(romLutTextbookPlan(rom as never)!.places[0]?.typeId).toBe("C-XOR");
  });
});
