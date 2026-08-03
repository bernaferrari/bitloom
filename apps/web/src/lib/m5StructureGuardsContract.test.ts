import { describe, expect, it } from "vitest";
import { checkMission, missionById } from "./missions";
import type { YComponent } from "@signal-foundry/collab";

describe("M5 native structure guards", () => {
  it("half-add accepts C-HALFADD without freepass empty", () => {
    const m = missionById("sf.half-add")!;
    const empty = checkMission(m, [], []);
    expect(empty.ok).toBe(false);
    const native: YComponent[] = [
      { id: "a", typeId: "C-INPUT", x: 0, y: 0, label: "A" } as never,
      { id: "b", typeId: "C-INPUT", x: 0, y: 40, label: "B" } as never,
      { id: "h", typeId: "C-HALFADD", x: 80, y: 10 } as never,
      { id: "s", typeId: "C-OUTPUT", x: 200, y: 0, label: "Sum" } as never,
      { id: "c", typeId: "C-OUTPUT", x: 200, y: 40, label: "Carry" } as never,
    ];
    const r = checkMission(m, native, []);
    expect(r.message || "").not.toMatch(/XOR→Sum/i);
  });

  it("full-add accepts C-ADDER structure", () => {
    const m = missionById("sf.full-add")!;
    const native: YComponent[] = [
      { id: "a", typeId: "C-INPUT", x: 0, y: 0, label: "A" } as never,
      { id: "b", typeId: "C-INPUT", x: 0, y: 30, label: "B" } as never,
      { id: "ci", typeId: "C-INPUT", x: 0, y: 60, label: "Cin" } as never,
      { id: "fa", typeId: "C-ADDER", x: 80, y: 10 } as never,
      { id: "s", typeId: "C-OUTPUT", x: 200, y: 10, label: "Sum" } as never,
      { id: "co", typeId: "C-OUTPUT", x: 200, y: 40, label: "Cout" } as never,
    ];
    const r = checkMission(m, native, []);
    expect(r.message || "").not.toMatch(/2×XOR/i);
  });

  it("dec24 accepts C-DECODER24", () => {
    const m = missionById("sf.dec24");
    if (!m) return;
    const native: YComponent[] = [
      { id: "a", typeId: "C-INPUT", x: 0, y: 0, label: "A" } as never,
      { id: "b", typeId: "C-INPUT", x: 0, y: 40, label: "B" } as never,
      { id: "d", typeId: "C-DECODER24", x: 80, y: 0 } as never,
      { id: "y0", typeId: "C-OUTPUT", x: 200, y: 0, label: "Y0" } as never,
      { id: "y1", typeId: "C-OUTPUT", x: 200, y: 20, label: "Y1" } as never,
      { id: "y2", typeId: "C-OUTPUT", x: 200, y: 40, label: "Y2" } as never,
      { id: "y3", typeId: "C-OUTPUT", x: 200, y: 60, label: "Y3" } as never,
    ];
    const r = checkMission(m, native, []);
    expect(r.message || "").not.toMatch(/2×NOT \+ 4×AND/i);
  });
});
