import { describe, expect, it } from "vitest";
import { checkMission, missionById } from "./missions";
import { firstLightTextbookPlan, needsFirstLightAssemble } from "./firstHour";

describe("first-light stranger one-click", () => {
  const io = [
    { id: "a", typeId: "C-INPUT", x: 200, y: 220, label: "A" },
    { id: "y", typeId: "C-LED", x: 480, y: 220, label: "Y" },
  ];

  it("places NOT and clears", () => {
    expect(needsFirstLightAssemble("sf.blink", io, [])).toBe(true);
    const plan0 = firstLightTextbookPlan(io)!;
    expect(plan0.places.map((p) => p.typeId)).toEqual(["C-NOT"]);
    const not = { id: "n", typeId: "C-NOT", x: plan0.places[0]!.x, y: plan0.places[0]!.y };
    const plan = firstLightTextbookPlan([...io, not])!;
    expect(plan.wires.length).toBe(2);
    const wires = plan.wires.map((pts, i) => ({
      id: `w${i}`,
      points: pts.flatMap((p) => [p.x, p.y]),
    }));
    const r = checkMission(missionById("sf.blink")!, [...io, not] as never[], wires as never[]);
    expect(r.ok, r.message).toBe(true);
  });
});
