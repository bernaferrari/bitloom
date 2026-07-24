import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  dec24TextbookPlan,
  memBitTextbookPlan,
  needsDec24Assemble,
  needsMemBitAssemble,
  needsPriEncAssemble,
  priEncTextbookPlan,
} from "./firstHour";

describe("encoder/decoder/mem-bit textbook coaches", () => {
  it("pri-enc builds Y1/Y0/V logic", () => {
    const comps = [
      { id: "a", typeId: "C-INPUT", x: 40, y: 100, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 40, y: 200, label: "B" },
      { id: "y1", typeId: "C-LED", x: 500, y: 100, label: "Y1" },
      { id: "y0", typeId: "C-LED", x: 500, y: 180, label: "Y0" },
      { id: "v", typeId: "C-LED", x: 500, y: 260, label: "V" },
    ];
    expect(needsPriEncAssemble("sf.pri-enc", comps as any, [])).toBe(true);
    const plan = priEncTextbookPlan(comps as any)!;
    expect(plan.places.map((p) => p.typeId).sort()).toEqual(["C-AND", "C-NOT", "C-OR"]);
    expect(plan.wires.length).toBeGreaterThanOrEqual(7);
  });

  it("dec24 and mem-bit plans place taught parts", () => {
    const dec = [
      { id: "a", typeId: "C-INPUT", x: 40, y: 100, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 40, y: 200, label: "B" },
      { id: "y0", typeId: "C-LED", x: 500, y: 80, label: "Y0" },
      { id: "y1", typeId: "C-LED", x: 500, y: 140, label: "Y1" },
      { id: "y2", typeId: "C-LED", x: 500, y: 200, label: "Y2" },
      { id: "y3", typeId: "C-LED", x: 500, y: 260, label: "Y3" },
    ];
    expect(needsDec24Assemble("sf.dec24", dec as any, [])).toBe(true);
    expect(dec24TextbookPlan(dec as any)!.places.filter((p) => p.typeId === "C-AND").length).toBe(4);

    const mem = [
      { id: "d", typeId: "C-INPUT", x: 40, y: 100, label: "D" },
      { id: "w", typeId: "C-INPUT", x: 40, y: 180, label: "WE" },
      { id: "c", typeId: "C-INPUT", x: 40, y: 260, label: "CLK" },
      { id: "q", typeId: "C-LED", x: 500, y: 180, label: "Q" },
    ];
    expect(needsMemBitAssemble("sf.mem-bit", mem as any, [])).toBe(true);
    const mp = memBitTextbookPlan(mem as any)!;
    expect(mp.places.some((p) => p.typeId === "C-REGISTER")).toBe(true);
    expect(mp.places.filter((p) => p.typeId === "C-AND").length).toBe(2);
  });

  it("wires studio coach paths", () => {
    const app = readFileSync(join(__dirname, "../editor/CircuitStudioApp.tsx"), "utf8");
    expect(app).toMatch(/priEncTextbookPlan/);
    expect(app).toMatch(/dec24TextbookPlan/);
    expect(app).toMatch(/memBitTextbookPlan/);
  });
});
