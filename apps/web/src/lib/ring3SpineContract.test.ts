import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { CURRICULUM_STAGES, nextLabPathStep } from "./curriculumStages";
import { seedForMissionId } from "./missionSeed";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";
import { needsRing3Assemble, ring3TextbookPlan, hasPrimaryAssembleCoach } from "./firstHour";
import { missionById } from "./missions";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const appCoach = readFileSync(join(here, "./coachCta.ts"), "utf8");
const appAll = app + "\n" + appCoach;

const prior = [
  ...CERTIFICATION_CAPSULE_IDS,
  "sf.alu-or",
  "sf.or-cover",
  "sf.kmap2",
  "sf.pla-sop",
  "sf.pri-enc",
  "sf.dec24",
  "sf.rom-lut",
  "sf.cmp-gt",
  "sf.fp-order",
  "sf.shift2",
  "sf.counter2",
  "sf.counter4",
  "sf.gray2",
];

describe("living ring3 on sequential spine (MIT one-hot state pedagogy)", () => {
  it("places one-hot ring after Gray and before edge-rise", () => {
    const st = CURRICULUM_STAGES.find((s) => s.id === "sequential")!;
    expect(st.labPath).toEqual([
      "sf.counter2",
      "sf.counter4",
      "sf.gray2",
      "sf.ring3",
      "sf.edge-rise",
      "sf.traffic",
      "sf.mutex-light",
      "sf.seq-10",
      "sf.sr-nor",
      "sf.jk-ff",
      "sf.setup-live",
      "sf.setup-hold",
      "sf.two-ff",
      "sf.meta-sync",
      "sf.uart-shift",
    ]);
    expect(st.requiredIds).toContain("sf.ring3");
    expect(nextLabPathStep(prior, "sf.gray2")).toBe("sf.ring3");
    expect(nextLabPathStep([...prior, "sf.ring3"], "sf.ring3")).toBe(
      "sf.edge-rise",
    );

    const cap = SIGNAL_FOUNDRY.find((c) => c.id === "sf.ring3")!;
    expect(cap.scaffold).toBe("living");
    expect(cap.domainId).toBe("sequential_timing");
    expect(cap.goal).toMatch(/one-hot|ring|rotate|100/i);
    expect(`${cap.desire} ${cap.blurb}`).toMatch(/Living Device/i);
    expect(seedForMissionId("sf.ring3")).toBe("ring3");
    expect(cap.rows.some((r) => r.out.Q0 === "1")).toBe(true);
  });

  it("mission + coach assemble plan exist", () => {
    expect(missionById("sf.ring3")?.seed).toBe("ring3");
    expect(hasPrimaryAssembleCoach("sf.ring3")).toBe(true);
    expect(appAll).toMatch(/Assemble ring · one-hot walk/);
    expect(appAll).toMatch(/else if \(mid === "sf\.ring3"\)/);
    expect(appAll).toMatch(/m\.id === "sf\.ring3"\) return true/);
    const io = [
      { id: "clk", typeId: "C-INPUT", x: 100, y: 280, label: "CLK" },
      { id: "q0", typeId: "C-LED", x: 640, y: 166, label: "Q0" },
      { id: "q1", typeId: "C-LED", x: 640, y: 266, label: "Q1" },
      { id: "q2", typeId: "C-LED", x: 640, y: 366, label: "Q2" },
    ];
    expect(needsRing3Assemble("sf.ring3", io, [])).toBe(true);
    const plan = ring3TextbookPlan(io);
    expect(plan).toBeTruthy();
    expect(plan!.places.filter((p) => p.typeId === "C-REGISTER")).toHaveLength(3);
    expect(plan!.wires.length).toBeGreaterThanOrEqual(9);
  });
});
