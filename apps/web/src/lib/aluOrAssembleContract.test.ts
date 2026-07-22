
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { aluOrTextbookPlan, needsAluOrAssemble, needsBuildRescue } from "./firstHour";
import { checkMission, missionById } from "./missions";

const here = dirname(fileURLToPath(import.meta.url));
const appSrc = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const appSrcCoach = readFileSync(join(here, "./coachCta.ts"), "utf8");
// include coach CTAs
const appSrcAll = appSrc + "\n" + appSrcCoach;

const missionSrc = readFileSync(join(here, "../editor/MissionPanel.tsx"), "utf8");

describe("sf.alu-or stage-1 assemble", () => {
  const io = [
    { id: "a", typeId: "C-INPUT", x: 100, y: 140, label: "A" },
    { id: "b", typeId: "C-INPUT", x: 100, y: 220, label: "B" },
    { id: "op", typeId: "C-INPUT", x: 100, y: 320, label: "OP" },
    { id: "y", typeId: "C-OUTPUT", x: 640, y: 188, label: "Y" },
  ];

  it("plans XOR+OR+MUX2 and clears", () => {
    expect(needsAluOrAssemble("sf.alu-or", io, [])).toBe(true);
    const plan = aluOrTextbookPlan(io)!;
    expect(plan.places.map((p) => p.typeId).sort()).toEqual(["C-MUX2", "C-OR", "C-XOR"]);
    expect(plan.wires.length).toBe(8);
    const comps = [
      ...io,
      { id: "x", typeId: "C-XOR", x: 280, y: 140 },
      { id: "o", typeId: "C-OR", x: 280, y: 240 },
      { id: "m", typeId: "C-MUX2", x: 460, y: 180 },
    ];
    const wires = plan.wires.map((pts, i) => ({
      id: `w${i}`,
      points: pts.flatMap((p) => [p.x, p.y]),
    }));
    const r = checkMission(missionById("sf.alu-or")!, comps as never[], wires as never[]);
    expect(r.ok, r.message).toBe(true);
  });

  it("UI coach", () => {
    expect(
      needsBuildRescue({
        mission: { id: "sf.alu-or", requirePrediction: true } as never,
        components: io,
        predictionLocked: true,
        wireCount: 0,
      }),
    ).toBe(true);
    expect(appSrcAll).toMatch(/Lock Y=0 · assemble ALU/);
    expect(appSrcAll).toMatch(/setPredDraft\(\{ Y: "0" \}\)/);
    expect(appSrcAll).toMatch(/aluOrTextbookPlan/);
    expect(missionSrc).toMatch(/data-pred-suggest-aluor/);
  });
});
