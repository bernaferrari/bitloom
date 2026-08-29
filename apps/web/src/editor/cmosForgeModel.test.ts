import { describe, expect, it } from "vitest";
import {
  CMOS_EXPR_KINDS,
  CMOS_STATIC_FNS,
  codeToCircuitSource,
  firstAssignableCodeLine,
  forgeStimInputs,
  nextBit,
  previewCellForType,
  resolveActiveCell,
  resolveElaboratedNet,
  toggleFetField,
  cmosAreaDelayLine,
  cmosForgeSupportTopic,
  cmosGateChain,
  cmosGateShort,
  cmosLevelPressed,
  cmosMinispecFirstLine,
} from "./cmosForgeModel";

describe("cmosForgeModel", () => {
  it("previews AND as a push path and other gates as cells", () => {
    expect(previewCellForType("C-AND")).toBeNull();
    expect(previewCellForType("C-NOT")?.id ?? previewCellForType("C-NOT")?.title).toBeTruthy();
  });

  it("resolves the active CMOS cell from type, code, and level", () => {
    const inv = resolveActiveCell({ typeId: "C-NOT", level: "cmos" });
    expect(inv).toBeTruthy();
    expect(inv?.inputs).toContain("A");
    const fromCode = resolveActiveCell({
      typeId: "C-CODE",
      level: "cmos",
      code: "// note\ny = not a\n",
    });
    expect(fromCode).toBeTruthy();
  });

  it("elaborates expr kinds and CODE lines", () => {
    expect(
      resolveElaboratedNet({ typeId: "C-NAND", exprKind: "nand" })?.expr.toLowerCase(),
    ).toMatch(/nand|not|and/);
    expect(
      resolveElaboratedNet({ typeId: "C-CODE", code: "y = a and b", exprKind: "not" }),
    ).toBeTruthy();
    expect(firstAssignableCodeLine("foo\ny = a xor b\n")).toBe("y = a xor b");
  });

  it("builds stimulus, toggles bits, and writes CODE-to-circuit source", () => {
    expect(nextBit("0")).toBe("1");
    expect(nextBit("1")).toBe("0");
    expect(forgeStimInputs(["A"], "1", "0")).toEqual({ A: "1" });
    expect(forgeStimInputs(["A", "B"], "1", "0")).toEqual({ A: "1", B: "0" });
    expect(codeToCircuitSource(undefined, "not")).toBe("y = not a");
    expect(codeToCircuitSource(undefined, "nand")).toBe("y = a nand b");
    expect(codeToCircuitSource("y = a or b", "not")).toBe("y = a or b");
    expect(CMOS_EXPR_KINDS).toContain("xnor");
    expect(CMOS_STATIC_FNS).toContain("XOR");
    const fets = [{ id: "p1", kind: "pmos" as const, gate: "A", a: "VDD", b: "Y" }];
    expect(toggleFetField(fets, 0, "kind", "nmos")[0]?.kind).toBe("nmos");
    expect(toggleFetField(fets, 0, "gate", "B")[0]?.gate).toBe("B");
    expect(cmosForgeSupportTopic()).toBe("hierarchy");
    expect(cmosLevelPressed("cmos", "cmos")).toBe(true);
    expect(cmosLevelPressed("gate", "cmos")).toBe(false);
    expect(cmosGateShort("C-NAND")).toBe("NAND");
    expect(cmosGateChain([{ typeId: "C-NOT" }, { typeId: "C-AND" }], " → ")).toBe("NOT → AND");
    expect(cmosAreaDelayLine({ area: 2, delay: 3, gateCount: 4 })).toBe("area≈2 · delay≈3 · n=4");
    expect(cmosMinispecFirstLine("y = a\nz = b")).toBe("y = a");
  });
});
