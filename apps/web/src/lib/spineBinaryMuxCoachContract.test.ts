import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  binarySpineSpec,
  binarySpineTextbookPlan,
  muxSpineSpec,
  muxSpineTextbookPlan,
  needsBinarySpineAssemble,
  needsMuxSpineAssemble,
  needsTwoFfAssemble,
  twoFfTextbookPlan,
} from "./firstHour";

describe("living spine binary/mux one-click coaches", () => {
  it("builds AND/OR spine textbook plans for load-use/ready-valid/tag-hit/stall-tax", () => {
    for (const id of ["sf.load-use-stall", "sf.ready-valid", "sf.tag-hit", "sf.stall-tax"] as const) {
      const spec = binarySpineSpec(id)!;
      expect(spec).toBeTruthy();
      const comps = [
        { id: "a", typeId: "C-INPUT", x: 40, y: 100, label: spec.aLabel },
        { id: "b", typeId: "C-INPUT", x: 40, y: 200, label: spec.bLabel },
        { id: "y", typeId: "C-LED", x: 400, y: 150, label: spec.yLabel },
      ];
      expect(needsBinarySpineAssemble(id, comps as any, [])).toBe(true);
      const plan = binarySpineTextbookPlan(id, comps as any)!;
      expect(plan.places[0]?.typeId).toBe(spec.gateType);
      expect(plan.wires.length).toBe(3);
    }
  });

  it("builds forward/wb mux textbook plans and two-ff chain", () => {
    const fwd = muxSpineSpec("sf.forward-mux")!;
    const comps = [
      { id: "rf", typeId: "C-INPUT", x: 40, y: 100, label: "RF" },
      { id: "ex", typeId: "C-INPUT", x: 40, y: 180, label: "EX" },
      { id: "fwd", typeId: "C-INPUT", x: 40, y: 260, label: "FWD" },
      { id: "y", typeId: "C-LED", x: 420, y: 180, label: "Y" },
    ];
    expect(needsMuxSpineAssemble("sf.forward-mux", comps as any, [])).toBe(true);
    const plan = muxSpineTextbookPlan("sf.forward-mux", comps as any)!;
    expect(plan.places.some((p) => p.typeId === "C-MUX2")).toBe(true);
    expect(plan.wires.length).toBe(4);

    const wb = [
      { id: "alu", typeId: "C-INPUT", x: 40, y: 100, label: "ALU" },
      { id: "mem", typeId: "C-INPUT", x: 40, y: 180, label: "MEM" },
      { id: "s", typeId: "C-INPUT", x: 40, y: 260, label: "MEMTOREG" },
      { id: "wd", typeId: "C-LED", x: 420, y: 180, label: "WD" },
    ];
    expect(muxSpineTextbookPlan("sf.wb-mux", wb as any)!.yLabel).toBe("WD");

    const ff = [
      { id: "a", typeId: "C-INPUT", x: 40, y: 100, label: "ASYNC" },
      { id: "c", typeId: "C-INPUT", x: 40, y: 200, label: "CLK" },
      { id: "s1", typeId: "C-LED", x: 500, y: 100, label: "S1" },
      { id: "sy", typeId: "C-LED", x: 500, y: 200, label: "SYNC" },
    ];
    expect(needsTwoFfAssemble("sf.two-ff", ff as any, [])).toBe(true);
    const tplan = twoFfTextbookPlan(ff as any)!;
    expect(tplan.places.filter((p) => p.typeId === "C-REGISTER").length).toBe(2);
  });

  it("wires studio coach paths for binary/mux/two-ff spine", () => {
    const app = readFileSync(join(__dirname, "../editor/CircuitStudioApp.tsx"), "utf8");
    expect(app).toMatch(/binarySpineTextbookPlan/);
    expect(app).toMatch(/muxSpineTextbookPlan/);
    expect(app).toMatch(/twoFfTextbookPlan/);
    expect(app).toMatch(/needsBinarySpineWireBridge/);
    expect(app).toMatch(/needsMuxSpineWireBridge/);
  });
});
