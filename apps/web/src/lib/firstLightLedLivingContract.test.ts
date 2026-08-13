import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkMission, missionById } from "./missions";
import { firstLightTextbookPlan, needsFirstLightAssemble } from "./firstHour";
import { sampleLivingDevice } from "./livingDevice";
import { computeExecutedTraceThroughput } from "./throughput";
import { demandProfile } from "./demandDial";

const here = dirname(fileURLToPath(import.meta.url));
const seeds = readFileSync(join(here, "../editor/starterSeeds.ts"), "utf8");

describe("first light LED Living Device", () => {
  it("seeds LED Y, accepts LED as mission output, and lights Living Device fabric", () => {
    expect(seeds).toMatch(/C-LED/);
    expect(seeds).toMatch(/First light — place NOT between A and LED Y/);

    const io = [
      { id: "a", typeId: "C-INPUT", x: 200, y: 260, label: "A" },
      { id: "y", typeId: "C-LED", x: 520, y: 260, label: "Y" },
    ];
    expect(needsFirstLightAssemble("sf.blink", io, [])).toBe(true);
    const plan0 = firstLightTextbookPlan(io)!;
    expect(plan0.places.map((p) => p.typeId)).toEqual(["C-NOT"]);
    const not = { id: "n", typeId: "C-NOT", x: plan0.places[0]!.x, y: plan0.places[0]!.y, label: "" };
    const plan = firstLightTextbookPlan([...io, not])!;
    const wires = plan.wires.map((pts, i) => ({
      id: `w${i}`,
      points: pts.flatMap((p) => [p.x, p.y]),
    }));
    const r = checkMission(missionById("sf.blink")!, [...io, not] as never[], wires as never[]);
    expect(r.ok, r.message).toBe(true);

    const living = sampleLivingDevice({
      profile: demandProfile(0),
      emitters: [{ id: "y", typeId: "C-LED", x: 520, y: 260, nodeKey: "y.a" }],
      values: { "y.a": "1" },
      simRunning: true,
      throughput: computeExecutedTraceThroughput({
        executedCycles: 1,
        declaredClockHz: 10,
        gateCount: 1,
      }),
    });
    expect(living.litCount).toBe(1);
    expect(living.coverageMet).toBe(true);
  });
});
