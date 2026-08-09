import { describe, expect, it } from "vitest";
import { applyMarqueeSelection, cycleSelectionId } from "./model";

describe("selection model", () => {
  it("replaces or additively merges marquee hits without duplicates", () => {
    const current = { componentIds: ["a", "b"], wireIds: ["w1"] };
    const hits = { componentIds: ["b", "c"], wireIds: ["w1", "w2"] };
    expect(applyMarqueeSelection(current, hits, false)).toEqual(hits);
    expect(applyMarqueeSelection(current, hits, true)).toEqual({
      componentIds: ["a", "b", "c"],
      wireIds: ["w1", "w2"],
    });
  });

  it("cycles stacked hits forward and backward from the current selection", () => {
    const hits = ["front", "middle", "back"];
    expect(cycleSelectionId(hits, "front")).toBe("middle");
    expect(cycleSelectionId(hits, "front", true)).toBe("back");
    expect(cycleSelectionId(hits, undefined)).toBe("front");
    expect(cycleSelectionId(hits, undefined, true)).toBe("back");
  });

  it("handles empty and singleton hit stacks", () => {
    expect(cycleSelectionId([], undefined)).toBeNull();
    expect(cycleSelectionId(["only"], undefined, true)).toBe("only");
  });
});
