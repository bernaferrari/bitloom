
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  fullAdderTextbookPlan,
  needsBuildRescue,
  needsFullAddAssemble,
} from "./firstHour";

const here = dirname(fileURLToPath(import.meta.url));
const appSrc = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const appSrcCoach = readFileSync(join(here, "./coachCta.ts"), "utf8");
// include coach CTAs
const appSrcAll = appSrc + "\n" + appSrcCoach;

const missionSrc = readFileSync(join(here, "../editor/MissionPanel.tsx"), "utf8");

describe("full-adder textbook assemble", () => {
  const io = [
    { id: "a", typeId: "C-INPUT", x: 100, y: 140, label: "A" },
    { id: "b", typeId: "C-INPUT", x: 100, y: 220, label: "B" },
    { id: "c", typeId: "C-INPUT", x: 100, y: 300, label: "Cin" },
    { id: "s", typeId: "C-OUTPUT", x: 600, y: 166, label: "Sum" },
    { id: "co", typeId: "C-OUTPUT", x: 600, y: 286, label: "Cout" },
  ];

  it("plans 5 gates and 12 wires from I/O-only board", () => {
    expect(needsFullAddAssemble("sf.full-add", io, [])).toBe(true);
    const plan = fullAdderTextbookPlan(io)!;
    expect(plan.places.length).toBe(5);
    expect(plan.places.map((p) => p.typeId).sort()).toEqual(
      ["C-AND", "C-AND", "C-OR", "C-XOR", "C-XOR"].sort(),
    );
    expect(plan.wires.length).toBe(12);
  });

  it("UI + rescue + pred chip", () => {
    expect(
      needsBuildRescue({
        mission: { id: "sf.full-add", requirePrediction: true } as never,
        components: io,
        predictionLocked: true,
        wireCount: 0,
      }),
    ).toBe(true);
    expect(appSrcAll).toMatch(/needsFullAddAssemble/);
    expect(appSrcAll).toMatch(/Build full-adder · lock Sum=0 Cout=0|Assemble textbook full-adder/);
    expect(appSrcAll).toMatch(/fullAdderTextbookPlan/);
    expect(missionSrc).toMatch(/data-pred-suggest-full/);
  });
});
