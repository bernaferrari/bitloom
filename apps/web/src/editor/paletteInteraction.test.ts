import { describe, expect, it } from "vitest";
import { paletteNavigationIndex } from "./paletteInteraction";

describe("palette keyboard navigation", () => {
  it("starts at the first result when browsing has not begun", () => {
    expect(paletteNavigationIndex("ArrowDown", 0, 5, false)).toBe(0);
    expect(paletteNavigationIndex("ArrowUp", 0, 5, false)).toBe(4);
  });
  it("uses the visible order and predictable bounds for arrows, Home and End", () => {
    expect(paletteNavigationIndex("ArrowRight", 2, 5)).toBe(3);
    expect(paletteNavigationIndex("ArrowLeft", 2, 5)).toBe(1);
    expect(paletteNavigationIndex("ArrowDown", 4, 5)).toBe(4);
    expect(paletteNavigationIndex("ArrowUp", 0, 5)).toBe(0);
    expect(paletteNavigationIndex("Home", 3, 5)).toBe(0);
    expect(paletteNavigationIndex("End", 1, 5)).toBe(4);
  });
  it("does not invent a result for an empty list or unrelated key", () => {
    expect(paletteNavigationIndex("ArrowDown", 0, 0)).toBeNull();
    expect(paletteNavigationIndex("Enter", 0, 3)).toBeNull();
    expect(paletteNavigationIndex("End", NaN, 3)).toBe(2);
    expect(paletteNavigationIndex("ArrowDown", 90, 3)).toBe(2);
  });
});
