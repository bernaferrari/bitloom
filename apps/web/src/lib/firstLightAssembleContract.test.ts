
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkMission, missionById } from "./missions";
import { firstLightTextbookPlan, needsFirstLightAssemble } from "./firstHour";

const here = dirname(fileURLToPath(import.meta.url));
const appSrc = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const appSrcCoach = readFileSync(join(here, "./coachCta.ts"), "utf8");
// include coach CTAs
const appSrcAll = appSrc + "\n" + appSrcCoach;


describe("first-light stranger one-click", () => {
  const io = [
    { id: "a", typeId: "C-INPUT", x: 200, y: 220, label: "A" },
    { id: "y", typeId: "C-OUTPUT", x: 480, y: 220, label: "Y" },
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

  it("UI coach", () => {
    expect(appSrcAll).toMatch(/Build first light · lock Y=1/);
    expect(appSrcAll).toMatch(/firstLightTextbookPlan/);
    expect(appSrcAll).toMatch(/Place NOT and light the LED/);
  });
});
