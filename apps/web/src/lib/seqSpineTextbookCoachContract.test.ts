import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  counter2TextbookPlan,
  edgeRiseTextbookPlan,
  needsCounter2Assemble,
  needsEdgeRiseAssemble,
  needsSrNorAssemble,
  srNorTextbookPlan,
} from "./firstHour";

describe("sequential spine textbook coaches (MIT softlock)", () => {
  it("edge-rise builds REG+NOT+AND pulse detector", () => {
    const comps = [
      { id: "a", typeId: "C-INPUT", x: 40, y: 100, label: "A" },
      { id: "c", typeId: "C-INPUT", x: 40, y: 200, label: "CLK" },
      { id: "y", typeId: "C-LED", x: 500, y: 140, label: "Y" },
    ];
    expect(needsEdgeRiseAssemble("sf.edge-rise", comps as any, [])).toBe(true);
    const plan = edgeRiseTextbookPlan(comps as any)!;
    expect(plan.places.map((p) => p.typeId).sort()).toEqual(["C-AND", "C-NOT", "C-REGISTER"]);
    expect(plan.wires.length).toBeGreaterThanOrEqual(5);
  });

  it("sr-nor builds cross-coupled NOR latch", () => {
    const comps = [
      { id: "s", typeId: "C-INPUT", x: 40, y: 100, label: "S" },
      { id: "r", typeId: "C-INPUT", x: 40, y: 200, label: "R" },
      { id: "q", typeId: "C-LED", x: 500, y: 140, label: "Q" },
    ];
    expect(needsSrNorAssemble("sf.sr-nor", comps as any, [])).toBe(true);
    const plan = srNorTextbookPlan(comps as any)!;
    expect(plan.places.filter((p) => p.typeId === "C-NOR").length).toBe(2);
    expect(plan.wires.length).toBeGreaterThanOrEqual(4);
  });

  it("counter2 builds 2-bit toggle spine and studio wires coaches", () => {
    const comps = [
      { id: "c", typeId: "C-INPUT", x: 40, y: 200, label: "CLK" },
      { id: "q0", typeId: "C-LED", x: 500, y: 120, label: "Q0" },
      { id: "q1", typeId: "C-LED", x: 500, y: 240, label: "Q1" },
    ];
    expect(needsCounter2Assemble("sf.counter2", comps as any, [])).toBe(true);
    const plan = counter2TextbookPlan(comps as any)!;
    expect(plan.places.filter((p) => p.typeId === "C-REGISTER").length).toBe(2);
    const app = readFileSync(join(__dirname, "../editor/CircuitStudioApp.tsx"), "utf8");
    expect(app).toMatch(/edgeRiseTextbookPlan/);
    expect(app).toMatch(/srNorTextbookPlan/);
    expect(app).toMatch(/counter2TextbookPlan/);
  });
});
