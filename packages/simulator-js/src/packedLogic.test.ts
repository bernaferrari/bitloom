import { createPackedLogicValue as value } from "@signal-foundry/core";
import { describe, expect, it } from "vitest";
import {
  packedAdd,
  packedAnd,
  packedConcat,
  packedDecoder,
  packedEqual,
  packedFromUnsigned,
  packedMux,
  packedShift,
  packedSlice,
  packedSplit,
  packedSub,
  packedToUnsigned,
  packedUnsignedLessThan,
  resolvePackedDrivers,
} from "./packedLogic";

describe("SimulationContractV2 packed operators", () => {
  it("applies bitwise truth tables and rejects implicit resizing", () => {
    expect(packedAnd(value(["1", "X", "Z", "0"]), value(["1", "0", "1", "1"])).bits).toEqual([
      "1",
      "0",
      "X",
      "0",
    ]);
    expect(() => packedAnd(value(["1"]), value(["0", "1"]))).toThrow(/width mismatch/);
  });

  it("resolves every bit with strengthless X and driver provenance", () => {
    const resolved = resolvePackedDrivers([
      { driverId: "a", value: value(["Z", "X", "1", "0"]) },
      { driverId: "b", value: value(["Z", "1", "1", "1"]) },
    ]);
    expect(resolved.value.bits).toEqual(["Z", "X", "1", "X"]);
    expect(resolved.bits.map((bit) => bit.classification)).toEqual([
      "contention",
      "resolved",
      "indeterminate",
      "undriven",
    ]);
    expect(resolved.bits[2]!.contributingDriverIds).toEqual(["a", "b"]);
    expect(resolved.bits.map((bit) => bit.bitIndex)).toEqual([0, 1, 2, 3]);
    expect(() =>
      resolvePackedDrivers([
        { driverId: "same", value: value(["0"]) },
        { driverId: "same", value: value(["1"]) },
      ]),
    ).toThrow(/unique/);
  });

  it("uses consensus for an unknown mux select", () => {
    expect(packedMux(value(["1", "0", "1"]), value(["1", "1", "1"]), value(["X"])).bits).toEqual([
      "1",
      "X",
      "1",
    ]);
    expect(packedMux(value(["0"]), value(["1"]), value(["Z"])).bits).toEqual(["X"]);
    expect(packedMux(value(["Z"]), value(["Z"]), value(["X"])).bits).toEqual(["X"]);
  });

  it("concatenates, slices, and splits in MSB-to-LSB order", () => {
    const joined = packedConcat([value(["1", "0"]), value(["X", "1", "Z"])]);
    expect(joined).toEqual({ width: 5, bits: ["1", "0", "X", "1", "Z"] });
    expect(packedSlice(joined, 3, 1).bits).toEqual(["0", "X", "1"]);
    expect(packedSplit(joined, [2, 3]).map((part) => part.bits)).toEqual([
      ["1", "0"],
      ["X", "1", "Z"],
    ]);
  });

  it("decodes known input and makes every output unknown for X/Z input", () => {
    expect(packedDecoder(value(["1", "0"])).bits).toEqual(["0", "1", "0", "0"]);
    expect(packedDecoder(value(["X", "0"])).bits).toEqual(["X", "X", "X", "X"]);
    expect(() => packedDecoder(value(Array.from({ length: 13 }, () => "0" as const)))).toThrow(
      /12/,
    );
  });

  it("wraps known arithmetic and preserves bits provable across X/Z possibilities", () => {
    expect(packedToUnsigned(packedAdd(packedFromUnsigned(4, 15n), packedFromUnsigned(4, 2n)))).toBe(
      1n,
    );
    expect(packedToUnsigned(packedSub(packedFromUnsigned(4, 1n), packedFromUnsigned(4, 2n)))).toBe(
      15n,
    );
    expect(packedAdd(value(["0", "0", "Z", "0"]), value(["0", "0", "0", "0"])).bits).toEqual([
      "0",
      "0",
      "X",
      "0",
    ]);
    expect(packedSub(value(["1", "0", "X", "0"]), value(["0", "0", "0", "0"])).bits).toEqual([
      "1",
      "0",
      "X",
      "0",
    ]);
    expect(packedEqual(value(["X", "0"]), value(["1", "1"])).bits).toEqual(["0"]);
    expect(packedEqual(value(["X", "0"]), value(["1", "0"])).bits).toEqual(["X"]);
    expect(packedUnsignedLessThan(value(["0", "X"]), value(["1", "X"])).bits).toEqual(["1"]);
    expect(packedUnsignedLessThan(value(["1", "X"]), value(["0", "X"])).bits).toEqual(["0"]);
  });

  it("performs logical and arithmetic shifts with explicit packed amounts", () => {
    const input = value(["1", "0", "1", "1"]);
    expect(packedShift(input, value(["0", "1"]), "left").bits).toEqual(["0", "1", "1", "0"]);
    expect(packedShift(input, value(["1", "0"]), "right").bits).toEqual(["0", "0", "1", "0"]);
    expect(packedShift(input, value(["1", "0"]), "arithmetic-right").bits).toEqual([
      "1",
      "1",
      "1",
      "0",
    ]);
    expect(packedShift(input, value(["X"]), "left").bits).toEqual(["X", "X", "X", "X"]);
    expect(packedShift(value(["Z", "1"]), value(["0"]), "left").bits).toEqual(["X", "1"]);
    expect(packedShift(value(["Z", "1"]), value(["1"]), "arithmetic-right").bits).toEqual([
      "X",
      "X",
    ]);
    expect(() => packedFromUnsigned(4097, 0n)).toThrow(/invalid/);
  });
});
