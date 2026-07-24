
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkMission, missionById } from "./missions";
import { gray2TextbookPlan, needsGray2Assemble } from "./firstHour";
import { nextLabPathStep } from "./curriculumStages";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

const here = dirname(fileURLToPath(import.meta.url));
const appSrc = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const appSrcCoach = readFileSync(join(here, "./coachCta.ts"), "utf8");
// include coach CTAs
const appSrcAll = appSrc + "\n" + appSrcCoach;


describe("sf.gray2 stage-2 assemble", () => {
  const io = [
    { id: "clk", typeId: "C-INPUT", x: 100, y: 260, label: "CLK" },
    { id: "q0", typeId: "C-LED", x: 660, y: 166, label: "Q0" },
    { id: "q1", typeId: "C-LED", x: 660, y: 286, label: "Q1" },
  ];

  it("Gray plan clears", () => {
    expect(needsGray2Assemble("sf.gray2", io, [])).toBe(true);
    const plan = gray2TextbookPlan(io)!;
    expect(plan.places.map((p) => p.typeId).sort()).toEqual(["C-NOT", "C-REGISTER", "C-REGISTER"]);
    const comps = [
      ...io,
      { id: "n", typeId: "C-NOT", x: 300, y: 160 },
      { id: "r0", typeId: "C-REGISTER", x: 460, y: 160, label: "r0" },
      { id: "r1", typeId: "C-REGISTER", x: 460, y: 280, label: "r1" },
    ];
    const wires = plan.wires.map((pts, i) => ({
      id: `w${i}`,
      points: pts.flatMap((p) => [p.x, p.y]),
    }));
    const r = checkMission(missionById("sf.gray2")!, comps as never[], wires as never[]);
    expect(r.ok, r.message).toBe(true);
    const done = [
      ...CERTIFICATION_CAPSULE_IDS,
      "sf.alu-or",
      "sf.kmap2",
      "sf.pla-sop",
      "sf.shift2",
      "sf.counter2",
      "sf.counter4",
      "sf.gray2",
    ];
    expect(nextLabPathStep(done, "sf.gray2")).toBe("sf.ring3");
    expect(nextLabPathStep([...done, "sf.ring3"], "sf.ring3")).toBe("sf.edge-rise");
  });

  it("UI", () => {
    expect(appSrcAll).toMatch(/Assemble Gray nibble walk/);
    expect(appSrcAll).toMatch(/gray2TextbookPlan/);
  });
});
