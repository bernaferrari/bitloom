import { describe, expect, it } from "vitest";
import { createPackedLogicValue, packedLogicBit, parsePackedLogicValue } from "./packedLogic";

describe("packed logic model", () => {
  it("uses an immutable MSB-first representation with LSB bit indexing", () => {
    const value = createPackedLogicValue(["1", "0", "X", "Z"]);
    expect(value).toEqual({ width: 4, bits: ["1", "0", "X", "Z"] });
    expect(packedLogicBit(value, 0)).toBe("Z");
    expect(packedLogicBit(value, 3)).toBe("1");
    expect(Object.isFrozen(value)).toBe(true);
    expect(Object.isFrozen(value.bits)).toBe(true);
  });

  it("strictly validates width, bits, and indexes", () => {
    expect(() => parsePackedLogicValue({ width: 2, bits: ["0"] })).toThrow(/match bits/);
    expect(() => parsePackedLogicValue({ width: 1, bits: ["2"] })).toThrow(/invalid/);
    expect(() => createPackedLogicValue([])).toThrow(/width/);
    expect(() => packedLogicBit(createPackedLogicValue(["0"]), 1)).toThrow(/outside/);
  });
});
