import { describe, expect, it } from "vitest";
import { formatPackedInputValue, parsePackedInputValue } from "./packedInputValue";

describe("packed input values", () => {
  it("accepts hex, binary, decimal, and exact-width four-state values", () => {
    expect(parsePackedInputValue("0xA5", 8)).toMatchObject({
      ok: true,
      value: { bits: [..."10100101"] },
    });
    expect(parsePackedInputValue("0b11", 8)).toMatchObject({
      ok: true,
      value: { bits: [..."00000011"] },
    });
    expect(parsePackedInputValue("17", 8)).toMatchObject({
      ok: true,
      value: { bits: [..."00010001"] },
    });
    expect(parsePackedInputValue("10XZ_01Z0", 8)).toMatchObject({
      ok: true,
      value: { bits: [..."10XZ01Z0"] },
    });
  });

  it("rejects overflow and ambiguous partial unknown values", () => {
    expect(parsePackedInputValue("256", 8)).toEqual({ ok: false, reason: "overflow" });
    expect(parsePackedInputValue("1X", 8)).toEqual({ ok: false, reason: "unknown-width" });
    expect(parsePackedInputValue("nope", 8)).toEqual({ ok: false, reason: "invalid" });
  });

  it("formats known nibble-aligned values as padded hex", () => {
    const parsed = parsePackedInputValue("1", 8);
    expect(parsed.ok && formatPackedInputValue(parsed.value)).toBe("0x01");
  });
});
