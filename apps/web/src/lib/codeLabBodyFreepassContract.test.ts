import { describe, expect, it } from "vitest";
import { checkMission, missionById } from "./missions";
import {
  ADD2_SOLUTION,
  MUTEX_LIGHT_SOLUTION,
  PLA_SOP_SOLUTION,
  ALU_W4_SOLUTION,
  ADD_W4_SOLUTION,
  ALU_W8_SOLUTION,
} from "./firstHour";
import {
  plaSopBodyOk,
  mutexLightBodyOk,
  add2BodyOk,
  aluWidthBodyOk,
  addWidthBodyOk,
} from "./codeLabBody";

function codeOnly(code: string, labels: { ins: string[]; outs: string[] }) {
  const comps: {
    id: string;
    typeId: string;
    x: number;
    y: number;
    label: string;
    code?: string;
  }[] = [{ id: "code", typeId: "C-CODE", x: 120, y: 40, label: "CODE", code }];
  let i = 0;
  for (const lab of labels.ins) {
    comps.push({ id: `i${i++}`, typeId: "C-INPUT", x: 0, y: i * 30, label: lab });
  }
  for (const lab of labels.outs) {
    comps.push({ id: `o${i++}`, typeId: "C-OUTPUT", x: 260, y: i * 30, label: lab });
  }
  return comps;
}

describe("CODE living body fail-fast (MIT no-stub bar)", () => {
  it("validators accept solutions and reject stubs", () => {
    expect(plaSopBodyOk(PLA_SOP_SOLUTION)).toBe(true);
    expect(plaSopBodyOk("y = a")).toBe(false);
    expect(mutexLightBodyOk(MUTEX_LIGHT_SOLUTION)).toBe(true);
    expect(mutexLightBodyOk("safe = g")).toBe(false);
    expect(add2BodyOk(ADD2_SOLUTION)).toBe(true);
    expect(add2BodyOk("s0 = 0")).toBe(false);
    expect(aluWidthBodyOk(ALU_W4_SOLUTION)).toBe(true);
    expect(aluWidthBodyOk("y = a")).toBe(false);
    expect(addWidthBodyOk(ADD_W4_SOLUTION)).toBe(true);
    expect(aluWidthBodyOk(ALU_W8_SOLUTION)).toBe(true);
  });

  it("checkMission fails stub CODE before vector table luck", () => {
    const cases: [string, string, { ins: string[]; outs: string[] }][] = [
      ["sf.pla-sop", "y = a", { ins: ["A", "B", "C"], outs: ["Y"] }],
      ["sf.mutex-light", "safe = 1", { ins: ["G", "Y", "R"], outs: ["SAFE"] }],
      ["sf.add2", "s0 = a0", { ins: ["A0", "A1", "B0", "B1"], outs: ["S0", "S1", "COUT"] }],
      ["sf.alu-w4", "y = a", { ins: ["A0", "B0", "OP"], outs: ["Y0"] }],
    ];
    for (const [id, stub, labs] of cases) {
      const m = missionById(id)!;
      const r = checkMission(m, codeOnly(stub, labs) as never, [] as never);
      expect(r.ok, id).toBe(false);
      expect(String(r.message || "").length, id).toBeGreaterThan(10);
    }
  });
});
