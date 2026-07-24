import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  ADD2_SOLUTION,
  MUTEX_LIGHT_SOLUTION,
  aluBitTextbookPlan,
  jkFfTextbookPlan,
  needsAluBitAssemble,
  needsJkFfAssemble,
  needsTrafficAssemble,
  trafficTextbookPlan,
  widthCodeSolution,
} from "./firstHour";

describe("remaining spine coaches (alu-bit/jk/traffic/code)", () => {
  it("alu-bit and jk-ff and traffic textbook plans", () => {
    const alu = [
      { id: "a", typeId: "C-INPUT", x: 40, y: 100, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 40, y: 180, label: "B" },
      { id: "op", typeId: "C-INPUT", x: 40, y: 260, label: "OP" },
      { id: "y", typeId: "C-LED", x: 500, y: 180, label: "Y" },
    ];
    expect(needsAluBitAssemble("sf.alu-bit", alu as any, [])).toBe(true);
    expect(aluBitTextbookPlan(alu as any)!.places.map((p) => p.typeId).sort()).toEqual([
      "C-MUX2",
      "C-XOR",
    ]);

    const jk = [
      { id: "j", typeId: "C-INPUT", x: 40, y: 100, label: "J" },
      { id: "k", typeId: "C-INPUT", x: 40, y: 180, label: "K" },
      { id: "c", typeId: "C-INPUT", x: 40, y: 260, label: "CLK" },
      { id: "q", typeId: "C-LED", x: 600, y: 180, label: "Q" },
    ];
    expect(needsJkFfAssemble("sf.jk-ff", jk as any, [])).toBe(true);
    expect(jkFfTextbookPlan(jk as any)!.places.some((p) => p.typeId === "C-REGISTER")).toBe(true);

    const tr = [
      { id: "q0", typeId: "C-INPUT", x: 40, y: 100, label: "Q0" },
      { id: "q1", typeId: "C-INPUT", x: 40, y: 200, label: "Q1" },
      { id: "g", typeId: "C-LED", x: 500, y: 80, label: "G" },
      { id: "y", typeId: "C-LED", x: 500, y: 160, label: "Y" },
      { id: "r", typeId: "C-LED", x: 500, y: 240, label: "R" },
    ];
    expect(needsTrafficAssemble("sf.traffic", tr as any, [])).toBe(true);
    expect(trafficTextbookPlan(tr as any)!.wires.length).toBeGreaterThanOrEqual(8);
  });

  it("add2/mutex code solutions via widthCodeSolution", () => {
    expect(widthCodeSolution("sf.add2")).toBe(ADD2_SOLUTION);
    expect(widthCodeSolution("sf.mutex-light")).toBe(MUTEX_LIGHT_SOLUTION);
    expect(ADD2_SOLUTION).toMatch(/s0|cout/i);
    expect(MUTEX_LIGHT_SOLUTION.toLowerCase()).toMatch(/safe/);
  });

  it("wires studio coach paths", () => {
    const app = readFileSync(join(__dirname, "../editor/CircuitStudioApp.tsx"), "utf8");
    expect(app).toMatch(/aluBitTextbookPlan/);
    expect(app).toMatch(/jkFfTextbookPlan/);
    expect(app).toMatch(/trafficTextbookPlan/);
    expect(app).toMatch(/ADD2_SOLUTION/);
    expect(app).toMatch(/MUTEX_LIGHT_SOLUTION/);
  });
});
