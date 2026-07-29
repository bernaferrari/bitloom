import { describe, expect, it } from "vitest";
import { checkMission, missionById } from "./missions";
import type { YComponent, YWire } from "@circuit-studio/collab";

function W(id: string, pts: number[]): YWire {
  return { id, points: pts } as YWire;
}

describe("stateful two-ff checker", () => {
  it("routes sf.two-ff through stateful path (empty board fails with structure coach)", () => {
    const m = missionById("sf.two-ff");
    expect(m).toBeTruthy();
    const r = checkMission(m!, [], []);
    expect(r.ok).toBe(false);
    expect(r.message || "").toMatch(/2-FF|REGISTER|Living Device/i);
  });

  it("accepts two registers in series on shared clock for structure", () => {
    const m = missionById("sf.two-ff")!;
    const comps: YComponent[] = [
      { id: "a", typeId: "C-INPUT", x: 0, y: 0, label: "ASYNC" } as never,
      { id: "clk", typeId: "C-INPUT", x: 0, y: 40, label: "CLK" } as never,
      { id: "r0", typeId: "C-REGISTER", x: 80, y: 0 } as never,
      { id: "r1", typeId: "C-REGISTER", x: 160, y: 0 } as never,
      { id: "y", typeId: "C-OUTPUT", x: 240, y: 0, label: "SYNC" } as never,
    ];
    // Not necessarily fully wired for pass — structure must not freepass empty
    const r = checkMission(m, comps, []);
    // With 2 regs present, should not fail the "needs two REGISTERs" guard
    expect(r.message || "").not.toMatch(/needs two REGISTERs/i);
  });
});
