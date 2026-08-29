import { describe, expect, it } from "vitest";
import { coachToastCopy } from "./coachToastCopy";

describe("starter seed toast PT polish", () => {
  it("avoids bare English lab-id prefixes in pt-BR seed status", () => {
    const samples: [string, RegExp][] = [
      [
        "Code AND — edit block to y = a and b, lock prediction, Test structure",
        /Código AND|Codigo AND/i,
      ],
      ["alu-w4 — edit CODE stub to implement the width equation", /ALU 4 bits/i],
      ["add-w4 — edit CODE stub to implement the width equation", /Soma 4 bits/i],
      ["alu-w8 — edit CODE stub to implement the width equation", /ALU 8 bits/i],
      ["Shift2 — place NOT+AND+MUX2: Y = S ? {A0,0} : {A1,A0}", /Deslocador 2 bits/i],
      ["Add2 — edit CODE (or gates): A1A0+B1B0 → S1S0, Cout", /Soma 2 bits/i],
      ["Gray2 — place 2×REGISTER + NOT: D0=¬Q1, D1=Q0 on CLK", /Gray 2 bits/i],
      [
        "Seq-10 — place REGISTER+NOT+AND: Y when prev was 1 and A is 0",
        /Sequência 10|Sequencia 10/i,
      ],
      ["ROM LUT — place XOR or CODE (y=a xor b), wire A·B → Y", /ROM\/LUT/i],
    ];
    for (const [en, rePt] of samples) {
      const pt = coachToastCopy(en, "pt-BR");
      expect(pt, en).toMatch(rePt);
      expect(pt.startsWith("alu-w")).toBe(false);
      expect(pt.startsWith("add-w")).toBe(false);
      expect(pt.startsWith("Code AND")).toBe(false);
      expect(pt.startsWith("Shift2")).toBe(false);
      expect(pt.startsWith("Add2")).toBe(false);
      expect(pt.startsWith("Seq-10")).toBe(false);
      expect(pt.startsWith("ROM LUT")).toBe(false);
    }
  });
});
