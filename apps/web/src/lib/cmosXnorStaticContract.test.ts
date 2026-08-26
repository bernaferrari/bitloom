import { describe, expect, it } from "vitest";
import { canBeSingleStaticCmos, canBeSingleStaticCmosCopy } from "./implementationDepth";

describe("CMOS forge XNOR pedagogy", () => {
  it("lists XNOR, rejects single-stage static, and localizes reasons", () => {
    const r = canBeSingleStaticCmos("XNOR");
    expect(r.ok).toBe(false);
    expect(r.reason).toMatch(/XNOR|equality|XOR/i);
    const pt = canBeSingleStaticCmosCopy("XNOR", "pt-BR");
    expect(pt.yesNo).toBe("não");
    expect(pt.reason).toMatch(/igualdade|XNOR/i);
    expect(pt.reason).not.toBe(r.reason);
    expect(canBeSingleStaticCmos("NAND").ok).toBe(true);
    expect(canBeSingleStaticCmosCopy("NAND", "pt-BR").yesNo).toBe("sim");
  });
});
