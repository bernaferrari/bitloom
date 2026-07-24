
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkMission, missionById } from "./missions";
import { needsShift2Assemble, shift2TextbookPlan } from "./firstHour";
import { stageClearEvent } from "./curriculumStages";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

const here = dirname(fileURLToPath(import.meta.url));
const appSrc = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const appSrcCoach = readFileSync(join(here, "./coachCta.ts"), "utf8");
// include coach CTAs
const appSrcAll = appSrc + "\n" + appSrcCoach;


describe("sf.shift2 stage boss assemble", () => {
  const io = [
    { id: "a0", typeId: "C-INPUT", x: 100, y: 140, label: "A0" },
    { id: "a1", typeId: "C-INPUT", x: 100, y: 220, label: "A1" },
    { id: "s", typeId: "C-INPUT", x: 100, y: 320, label: "S" },
    { id: "y0", typeId: "C-LED", x: 560, y: 156, label: "Y0" },
    { id: "y1", typeId: "C-LED", x: 560, y: 236, label: "Y1" },
  ];

  it("plan places NOT+AND+MUX and clears", () => {
    expect(needsShift2Assemble("sf.shift2", io, [])).toBe(true);
    const plan = shift2TextbookPlan(io)!;
    expect(plan.places.map((p) => p.typeId).sort()).toEqual(["C-AND", "C-MUX2", "C-NOT"]);
    expect(plan.wires.length).toBe(8);
    expect(plan.snaps.length).toBe(5);
    const comps = [
      ...io,
      { id: "n", typeId: "C-NOT", x: 260, y: 310 },
      { id: "and", typeId: "C-AND", x: 380, y: 150 },
      { id: "mux", typeId: "C-MUX2", x: 380, y: 230 },
    ];
    const wires = plan.wires.map((pts, i) => ({ id: `w${i}`, points: pts }));
    const r = checkMission(missionById("sf.shift2")!, comps as never[], wires as never[]);
    expect(r.ok, r.message).toBe(true);
    const before = [...CERTIFICATION_CAPSULE_IDS, "sf.alu-or", "sf.or-cover", "sf.kmap2", "sf.pla-sop", "sf.pri-enc", "sf.dec24", "sf.rom-lut", "sf.cmp-gt", "sf.fp-order"];
    const after = [...before, "sf.shift2"];
    const ev = stageClearEvent(before, after)!;
    expect(ev.cleared.id).toBe("boolean");
    expect(ev.next?.id).toBe("sequential");
  });

  it("UI", () => {
    expect(appSrcAll).toMatch(/Assemble 2-bit left shift/);
    expect(appSrcAll).toMatch(/shift2TextbookPlan/);
  });
});
