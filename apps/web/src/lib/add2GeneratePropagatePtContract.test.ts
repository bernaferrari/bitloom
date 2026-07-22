import { describe, expect, it } from "vitest";
import { blueprintCopy } from "./blueprintCopy";

describe("add2 generate/propagate PT", () => {
  it("uses gera/propaga not bare generates/propagates", () => {
    const bp = blueprintCopy("sf.add2", "pt-BR", {
      prompt: "Write Cout in generates/propagates or gates used.",
      hint: "Carry walks.",
    });
    expect(bp.prompt.toLowerCase()).toMatch(/gera\/propaga|g\/p|portas/);
    expect(bp.prompt.toLowerCase()).not.toMatch(/generates\/propagates/);
    expect(bp.prompt.toLowerCase()).toMatch(/meio\/completo|ripple|s0|lsb/);
  });
});
