import { describe, expect, it } from "vitest";
import { getComponentDef, listPalette } from "./catalog";

describe("P0 catalog", () => {
  it("includes core gates and io", () => {
    const ids = listPalette().map((c) => c.typeId);
    expect(ids).toEqual(
      expect.arrayContaining(["C-AND", "C-OR", "C-NOT", "C-NAND", "C-NOR", "C-INPUT", "C-OUTPUT"]),
    );
  });

  it("AND has two inputs and one output", () => {
    const and = getComponentDef("C-AND");
    expect(and?.pins.filter((p) => p.direction === "in")).toHaveLength(2);
    expect(and?.pins.filter((p) => p.direction === "out")).toHaveLength(1);
  });
});

describe("debug instruments", () => {
  it("lists probe hex and assert in palette", () => {
    const ids = listPalette().map((c) => c.typeId);
    for (const id of ["C-PROBE", "C-HEXDIG", "C-BITBAR", "C-SCOPE", "C-ASSERT", "C-LABEL", "C-SEVEN_SEG"]) {
      expect(ids).toContain(id);
      expect(getComponentDef(id)?.family).toBe("debug");
    }
  });
});
