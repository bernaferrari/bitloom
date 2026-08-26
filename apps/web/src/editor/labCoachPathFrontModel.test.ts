import { describe, expect, it } from "vitest";
import {
  cpiLabel,
  matchAttr,
  nandBoth1Note,
  nandDeMorganLine,
  nandGateLine,
  runArmedAttr,
  runModeToggleNote,
  showNandCoach,
  showRunCoach,
  showSuCoach,
  showSynCoach,
  toggleRunMode,
} from "./labCoachPathFrontModel";

describe("labCoachPathFrontModel", () => {
  it("gates path-front presentation by tab and snap", () => {
    expect(showNandCoach("nand", { match: true })).toBe(true);
    expect(showNandCoach("nand", null)).toBe(false);
    expect(showSynCoach("syn", { id: "and" })).toBe(true);
    expect(showRunCoach("run", { demoId: "add" })).toBe(true);
    expect(showSuCoach("su", { phase: "ok" })).toBe(true);
    expect(showSuCoach("nand", { phase: "ok" })).toBe(false);
  });

  it("formats path-front copy leftovers", () => {
    expect(matchAttr(true)).toBe("1");
    expect(matchAttr(false)).toBe("0");
    expect(nandBoth1Note()).toMatch(/Both 1/);
    expect(nandGateLine(0)).toBe("NOT(A AND B)=0");
    expect(nandDeMorganLine(1)).toBe("NOT A OR NOT B=1");
    expect(runArmedAttr(true)).toBe("1");
    expect(toggleRunMode("single")).toBe("pipe5");
    expect(toggleRunMode("pipe5")).toBe("single");
    expect(runModeToggleNote()).toMatch(/toggled/);
    expect(cpiLabel(1.5)).toBe("CPI 1.50");
  });
});
