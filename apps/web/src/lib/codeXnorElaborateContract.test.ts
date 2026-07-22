import { describe, expect, it } from "vitest";
import { elaborateCodeLine } from "./implementationDepth";
import { codeToCircuit } from "./codeToCircuit";

describe("code elaborates XNOR equality", () => {
  it("parses y = a xnor b into C-XNOR", () => {
    const net = elaborateCodeLine("y = a xnor b");
    expect(net).toBeTruthy();
    expect(net!.gates.some((g) => g.typeId === "C-XNOR")).toBe(true);
    expect(net!.expr || "").toMatch(/XNOR/i);
    const r = codeToCircuit("y = a xnor b");
    expect(r.kind).toBe("structure");
    if (r.kind === "structure") {
      expect(r.net.gates.some((g) => g.typeId === "C-XNOR")).toBe(true);
    }
  });
});
