
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { needsRing3Assemble, ring3TextbookPlan, hasPrimaryAssembleCoach } from "./firstHour";
import { missionById } from "./missions";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const appCoach = readFileSync(join(here, "./coachCta.ts"), "utf8");
// include coach CTAs
const appAll = app + "\n" + appCoach;


describe("Ring of three elective stranger surface", () => {
  it("mission + coach assemble plan exist", () => {
    expect(missionById("sf.ring3")?.seed).toBe("ring3");
    expect(hasPrimaryAssembleCoach("sf.ring3")).toBe(true);
    expect(appAll).toMatch(/Assemble ring · one-hot walk/);
    expect(appAll).toMatch(/else if \(mid === "sf\.ring3"\)/);
    expect(appAll).toMatch(/m\.id === "sf\.ring3"\) return true/);
    const io = [
      { id: "clk", typeId: "C-INPUT", x: 100, y: 280, label: "CLK" },
      { id: "q0", typeId: "C-OUTPUT", x: 640, y: 166, label: "Q0" },
      { id: "q1", typeId: "C-OUTPUT", x: 640, y: 266, label: "Q1" },
      { id: "q2", typeId: "C-OUTPUT", x: 640, y: 366, label: "Q2" },
    ];
    expect(needsRing3Assemble("sf.ring3", io, [])).toBe(true);
    const plan = ring3TextbookPlan(io);
    expect(plan).toBeTruthy();
    expect(plan!.places.filter((p) => p.typeId === "C-REGISTER")).toHaveLength(3);
    expect(plan!.wires.length).toBeGreaterThanOrEqual(9);
  });
});
