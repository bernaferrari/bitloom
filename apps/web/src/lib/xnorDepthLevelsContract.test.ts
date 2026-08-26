import { describe, expect, it } from "vitest";
import { levelsAvailableForType } from "./implementationDepth";
import { generateMinispec } from "./minispec";

describe("XNOR implementation depth levels", () => {
  it("offers boolean/gate/cmos depth for C-XNOR and clean minispec op type", () => {
    const levels = levelsAvailableForType("C-XNOR");
    expect(levels).toContain("boolean");
    expect(levels).toContain("gate");
    expect(levels).toContain("cmos");
    const src = generateMinispec({ name: "eq", width: 1, op: "xnor", style: "generate" });
    expect(src).toMatch(/xnor|~\(.*\^/);
  });
});
