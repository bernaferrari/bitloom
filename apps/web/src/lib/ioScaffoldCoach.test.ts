
import { describe, expect, it } from "vitest";
import { MISSIONS, checkMission, buildScaffoldHint, coachFirstFail, missionById } from "./missions";

describe("I/O scaffold structure coaches", () => {
  it("sf.and without AND fails with place coach", () => {
    const m = missionById("sf.and")!;
    const comps = [
      { id: "a", typeId: "C-INPUT", x: 0, y: 0, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 0, y: 40, label: "B" },
      { id: "y", typeId: "C-OUTPUT", x: 200, y: 20, label: "Y" },
    ] as never[];
    const r = checkMission(m, comps, [] as never[]);
    expect(r.ok).toBe(false);
    expect(r.message || "").toMatch(/Place AND/i);
    expect(buildScaffoldHint(m)).toMatch(/AND/);
    expect(coachFirstFail(r, m)).toMatch(/Gates/i);
  });

  it("sf.half-add without XOR/AND fails with build coach", () => {
    const m = missionById("sf.half-add")!;
    const comps = [
      { id: "a", typeId: "C-INPUT", x: 0, y: 0, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 0, y: 40, label: "B" },
      { id: "s", typeId: "C-OUTPUT", x: 200, y: 0, label: "Sum" },
      { id: "c", typeId: "C-OUTPUT", x: 200, y: 40, label: "Carry" },
    ] as never[];
    const r = checkMission(m, comps, [] as never[]);
    expect(r.ok).toBe(false);
    expect(r.message || "").toMatch(/XOR|Half-adder/i);
  });

  it("sf.mux21 without mux still coaches", () => {
    const m = missionById("sf.mux21")!;
    const comps = [
      { id: "a", typeId: "C-INPUT", x: 0, y: 0, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 0, y: 40, label: "B" },
      { id: "s", typeId: "C-INPUT", x: 0, y: 80, label: "S" },
      { id: "y", typeId: "C-OUTPUT", x: 200, y: 40, label: "Y" },
    ] as never[];
    const r = checkMission(m, comps, [] as never[]);
    expect(r.ok).toBe(false);
    expect(r.message || "").toMatch(/mux/i);
    expect(buildScaffoldHint(m)).toMatch(/MUX2/);
  });
});

  it("sf.full-add without network fails with build coach", () => {
    const m = missionById("sf.full-add")!;
    const comps = [
      { id: "a", typeId: "C-INPUT", x: 0, y: 0, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 0, y: 40, label: "B" },
      { id: "c", typeId: "C-INPUT", x: 0, y: 80, label: "Cin" },
      { id: "s", typeId: "C-OUTPUT", x: 200, y: 0, label: "Sum" },
      { id: "co", typeId: "C-OUTPUT", x: 200, y: 40, label: "Cout" },
    ] as never[];
    const r = checkMission(m, comps, [] as never[]);
    expect(r.ok).toBe(false);
    expect(r.message || "").toMatch(/Full-adder|XOR/i);
    expect(buildScaffoldHint(m)).toMatch(/half-adders|XOR/i);
  });
