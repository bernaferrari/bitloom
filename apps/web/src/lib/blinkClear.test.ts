import { describe, expect, it } from "vitest";
import { checkMission, missionById, flattenWirePoints } from "./missions";
import { setPredLocked, setPredDraft, resetPredGate, getPredictionLocked } from "./predGate";
import { nextCertificationId } from "./campaignPaths";

describe("blink clear contract", () => {
  it("I/O alone fails — must place NOT", () => {
    const m = missionById("sf.blink")!;
    const r = checkMission(
      m,
      [
        { id: "i1", typeId: "C-INPUT", x: 200, y: 260, label: "A" },
        { id: "o1", typeId: "C-LED", x: 520, y: 260, label: "Y" },
      ] as never[],
      [] as never[],
    );
    expect(r.ok).toBe(false);
    expect(r.message || "").toMatch(/NOT|first light/i);
  });

  const comps = [
    { id: "i1", typeId: "C-INPUT", x: 200, y: 260, label: "A" },
    { id: "n1", typeId: "C-NOT", x: 360, y: 260, label: "" },
    { id: "o1", typeId: "C-LED", x: 520, y: 260, label: "Y" },
  ] as never[];
  const wiresObj = [
    {
      id: "w1",
      points: [
        { x: 228, y: 274 },
        { x: 360, y: 274 },
      ],
    },
    {
      id: "w2",
      points: [
        { x: 400, y: 274 },
        { x: 520, y: 274 },
      ],
    },
  ] as never[];
  const wiresFlat = [
    { id: "w1", points: [228, 274, 360, 274] },
    { id: "w2", points: [400, 274, 520, 274] },
  ] as never[];

  it("flattenWirePoints accepts object or flat points", () => {
    expect(
      flattenWirePoints([
        { x: 1, y: 2 },
        { x: 3, y: 4 },
      ]),
    ).toEqual([1, 2, 3, 4]);
    expect(flattenWirePoints([1, 2, 3, 4])).toEqual([1, 2, 3, 4]);
  });

  it("checkMission passes inverter seed geometry (object points)", () => {
    const m = missionById("sf.blink")!;
    const r0 = checkMission(m, comps, wiresObj);
    expect(r0.ok, r0.message).toBe(true);
  });

  it("checkMission passes inverter seed geometry (flat points)", () => {
    const m = missionById("sf.blink")!;
    const r0 = checkMission(m, comps, wiresFlat);
    expect(r0.ok, r0.message).toBe(true);
  });

  it("requires prediction lock semantics", () => {
    resetPredGate(true);
    expect(getPredictionLocked()).toBe(false);
    setPredDraft({ Y: "1" });
    setPredLocked(true);
    expect(getPredictionLocked()).toBe(true);
  });

  it("cert next after blink is and, then mux21", () => {
    expect(nextCertificationId(["sf.blink"])).toBe("sf.and");
    expect(nextCertificationId(["sf.blink", "sf.and"])).toBe("sf.mux21");
  });
});
