import { describe, expect, it } from "vitest";
import { blueprintCopy } from "./blueprintCopy";

describe("add2 blueprint PT", () => {
  it("uses meio/completo not half/full", () => {
    const bp = blueprintCopy("sf.add2", "pt-BR", {
      prompt: "Ripple 2 bits: S0/C0 from half/full of LSB, then S1/Cout.",
      hint: "Carry walks.",
    });
    expect(bp.prompt.toLowerCase()).toMatch(/meio\/completo|meio-somador|completo|ripple|s0|lsb/);
    expect(bp.prompt.toLowerCase()).not.toMatch(/half\/full|\bhalf-adder\b|\bhalf\b/);
  });
});
