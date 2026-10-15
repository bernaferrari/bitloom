import { describe, expect, it } from "vitest";
import { gateJunction } from "./gateJunction";

describe("gate junction teaching rules", () => {
  it("presents inverted junctions separately without treating storage as a combinational machine", () => {
    expect(gateJunction("nand", 2)).toEqual({ rule: "both", symbol: "∧", inverted: true });
    expect(gateJunction("nor", 2)).toEqual({ rule: "any", symbol: "∨", inverted: true });
    expect(gateJunction("xnor", 2)).toEqual({ rule: "different", symbol: "≠", inverted: true });
    expect(gateJunction("not", 1)).toEqual({ rule: "flip", symbol: "¬", inverted: false });
    expect(gateJunction("dff", 2)).toBeNull();
    expect(gateJunction("reg", 3)).toBeNull();
  });
  it("uses difference only for two-input XOR so it cannot misteach multi-input parity", () => {
    expect(gateJunction("xor", 2)?.rule).toBe("different");
    expect(gateJunction("xor", 3)).toBeNull();
    expect(gateJunction("xnor", 4)).toBeNull();
    expect(gateJunction("and", 3)?.rule).toBe("all");
    expect(gateJunction("or", 4)?.rule).toBe("any");
    expect(gateJunction("and", 1)).toBeNull();
  });
});
