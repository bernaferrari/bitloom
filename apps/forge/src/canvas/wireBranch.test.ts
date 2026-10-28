import { describe, expect, it } from "vitest";
import { wireBranchAt } from "./wireBranch";

describe("branch geometry", () => {
  it("keeps preceding bends and projects onto a vertical segment", () => {
    const pts = [{ x: 0, y: 0 }, { x: 8, y: 0 }, { x: 8, y: 10 }, { x: 20, y: 10 }];
    expect(wireBranchAt({ pts }, { x: 8.2, y: 5.8 })).toEqual({ point: { x: 8, y: 6 }, horizontal: false, via: [{ x: 8, y: 0 }, { x: 8, y: 6 }] });
  });
  it("clamps to the route and handles reversed horizontal segments", () => {
    expect(wireBranchAt({ pts: [{ x: 10, y: 2 }, { x: 0, y: 2 }] }, { x: 3.2, y: 2.1 })?.point).toEqual({ x: 3, y: 2 });
    expect(wireBranchAt({ pts: [{ x: 0, y: 0 }, { x: 2, y: 0 }] }, { x: 8, y: 0 })?.point).toEqual({ x: 2, y: 0 });
    expect(wireBranchAt({ pts: [] }, { x: 0, y: 0 })).toBeNull();
  });
});
