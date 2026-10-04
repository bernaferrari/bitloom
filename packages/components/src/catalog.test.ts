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

  it("ships M5 sequential / plexers / arith parts", () => {
    for (const id of [
      "C-BUF",
      "C-TRI",
      "C-DFF",
      "C-TFF",
      "C-JKFF",
      "C-LATCH",
      "C-SR",
      "C-DEMUX12",
      "C-DECODER24",
      "C-HALFADD",
      "C-ADDER",
      "C-ROM4",
      "C-PULL",
      "C-RAM8",
    ]) {
      expect(getComponentDef(id), id).toBeTruthy();
    }
    expect(getComponentDef("C-DEMUX12")?.family).toBe("plexers");
    expect(getComponentDef("C-DFF")?.family).toBe("sequential");
    expect(getComponentDef("C-HALFADD")?.family).toBe("arith");
  });

  it("declares exact widths for functional packed parts and explicit adapters", () => {
    expect(getComponentDef("C-BUS8-AND")?.pins.map((pin) => pin.bitWidth)).toEqual([8, 8, 8]);
    expect(getComponentDef("C-BUS4-NOT")?.pins.map((pin) => pin.bitWidth)).toEqual([4, 4]);
    expect(getComponentDef("C-BUS8-SPLIT4")?.pins.map((pin) => pin.bitWidth)).toEqual([8, 4, 4]);
    expect(getComponentDef("C-BUS8-CONCAT4")?.pins.map((pin) => pin.bitWidth)).toEqual([4, 4, 8]);
    expect(getComponentDef("C-BUS8-MUX")?.pins.map((pin) => pin.bitWidth)).toEqual([8, 8, 1, 8]);
    expect(getComponentDef("C-BUS8-REGISTER")?.pins.map((pin) => pin.bitWidth)).toEqual([
      8, 1, 1, 8,
    ]);
    expect(getComponentDef("C-BUS8-RAM16")?.pins.map((pin) => pin.bitWidth)).toEqual([
      4, 8, 1, 1, 8,
    ]);
  });

  it("offers arithmetic parts with exact eight-bit ports and usable geometry", () => {
    for (const op of ["MUL", "DIV", "NEG", "SHL", "SHR", "SAR", "POPCOUNT"]) {
      const part = getComponentDef(`C-BUS8-${op}`)!;
      expect(part.family).toBe("arith");
      expect(part.pins.map((pin) => pin.id)).toEqual(
        op === "NEG" || op === "POPCOUNT" ? ["a", "y"] : ["a", "b", "y"],
      );
      expect(part.pins.every((pin) => pin.bitWidth === 8)).toBe(true);
      expect(part.pins.find((pin) => pin.id === "y")?.offset.x).toBe(part.width);
    }
  });
});

describe("debug instruments", () => {
  it("lists probe hex and assert in palette", () => {
    const ids = listPalette().map((c) => c.typeId);
    for (const id of [
      "C-PROBE",
      "C-HEXDIG",
      "C-BITBAR",
      "C-SCOPE",
      "C-ASSERT",
      "C-LABEL",
      "C-SEVEN_SEG",
    ]) {
      expect(ids).toContain(id);
      expect(getComponentDef(id)?.family).toBe("debug");
    }
  });
});
