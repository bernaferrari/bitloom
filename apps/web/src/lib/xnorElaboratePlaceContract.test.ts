import { describe, expect, it } from "vitest";
import { elaborateExpr } from "./implementationDepth";
import { generateMinispec } from "./minispec";

describe("XOR/XNOR elaborate-place path", () => {
  it("types placeElaboratedNet for xor/xnor and ships vecXnor minispec", () => {
    const net = elaborateExpr({ kind: "xnor", a: "A", b: "B" });
    expect(net.gates.some((g) => g.typeId === "C-XNOR")).toBe(true);
    const src = generateMinispec({ name: "vecXnor", width: 8, op: "xnor", style: "generate" });
    expect(src).toMatch(/~\(a\[i\] \^ b\[i\]\)/);
    expect(src).toMatch(/vecXnor|module/);
  });
});
