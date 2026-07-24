
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkMission, missionById } from "./missions";
import { counter4TextbookPlan, needsCounter4Assemble } from "./firstHour";
import { nextLabPathStep } from "./curriculumStages";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

const here = dirname(fileURLToPath(import.meta.url));
const appSrc = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const appSrcCoach = readFileSync(join(here, "./coachCta.ts"), "utf8");
// include coach CTAs
const appSrcAll = appSrc + "\n" + appSrcCoach;


describe("sf.counter4 stage-2 assemble", () => {
  const io = [
    { id: "clk", typeId: "C-INPUT", x: 80, y: 300, label: "CLK" },
    { id: "q0", typeId: "C-LED", x: 560, y: 106, label: "Q0" },
    { id: "q1", typeId: "C-LED", x: 560, y: 206, label: "Q1" },
    { id: "q2", typeId: "C-LED", x: 560, y: 306, label: "Q2" },
    { id: "q3", typeId: "C-LED", x: 560, y: 426, label: "Q3" },
  ];

  it("ripple plan clears and unlocks gray2", () => {
    expect(needsCounter4Assemble("sf.counter4", io, [])).toBe(true);
    const plan = counter4TextbookPlan(io)!;
    expect(plan.places.filter((p) => p.typeId === "C-REGISTER").length).toBe(4);
    expect(plan.wires.length).toBeGreaterThanOrEqual(20);
    const comps = [
      ...io,
      { id: "n0", typeId: "C-NOT", x: 260, y: 100 },
      { id: "r0", typeId: "C-REGISTER", x: 400, y: 100, label: "r0" },
      { id: "x1", typeId: "C-XOR", x: 260, y: 200 },
      { id: "r1", typeId: "C-REGISTER", x: 400, y: 200, label: "r1" },
      { id: "a2", typeId: "C-AND", x: 200, y: 300 },
      { id: "x2", typeId: "C-XOR", x: 300, y: 320 },
      { id: "r2", typeId: "C-REGISTER", x: 400, y: 300, label: "r2" },
      { id: "a3a", typeId: "C-AND", x: 200, y: 420 },
      { id: "a3b", typeId: "C-AND", x: 280, y: 440 },
      { id: "x3", typeId: "C-XOR", x: 340, y: 440 },
      { id: "r3", typeId: "C-REGISTER", x: 400, y: 420, label: "r3" },
    ];
    const wires = plan.wires.map((pts, i) => ({
      id: `w${i}`,
      points: pts.flatMap((p) => [p.x, p.y]),
    }));
    const r = checkMission(missionById("sf.counter4")!, comps as never[], wires as never[]);
    expect(r.ok, r.message).toBe(true);
    const done = [
      ...CERTIFICATION_CAPSULE_IDS,
      "sf.alu-or",
      "sf.kmap2",
      "sf.pla-sop",
      "sf.shift2",
      "sf.counter2",
      "sf.counter4",
    ];
    expect(nextLabPathStep(done, "sf.counter4")).toBe("sf.gray2");
  });

  it("UI", () => {
    expect(appSrcAll).toMatch(/Assemble 4-bit up-counter/);
    expect(appSrcAll).toMatch(/counter4TextbookPlan/);
  });
});
