
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { layoutCodeBlock, parseCodeBlock } from "@circuit-studio/simulator-js";
import { checkMission, missionById } from "./missions";
import { PLA_SOP_SOLUTION, needsPlaSopFix, plaSopBodyOk } from "./firstHour";

const here = dirname(fileURLToPath(import.meta.url));
const appSrc = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const appSrcCoach = readFileSync(join(here, "./coachCta.ts"), "utf8");
// include coach CTAs
const appSrcAll = appSrc + "\n" + appSrcCoach;


function pinAt(src: string, cx: number, cy: number, id: string) {
  const box = layoutCodeBlock(parseCodeBlock(src));
  const p = box.pins.find((x) => x.id === id || (x as { name?: string }).name === id)!;
  return { x: cx + p.offset.x, y: cy + p.offset.y };
}

describe("sf.pla-sop stage coach", () => {
  it("majority SOP body clears", () => {
    expect(plaSopBodyOk("y = a")).toBe(false);
    expect(plaSopBodyOk(PLA_SOP_SOLUTION)).toBe(true);
    expect(needsPlaSopFix([{ typeId: "C-CODE", code: "y = a" }])).toBe(true);
    const m = missionById("sf.pla-sop")!;
    const cx = 300, cy = 180;
    const good = PLA_SOP_SOLUTION;
    const comps = [
      { id: "a", typeId: "C-INPUT", x: 100, y: 140, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 100, y: 220, label: "B" },
      { id: "c", typeId: "C-INPUT", x: 100, y: 300, label: "C" },
      { id: "code", typeId: "C-CODE", x: cx, y: cy, label: "PLA", code: good },
      { id: "y", typeId: "C-OUTPUT", x: 560, y: 206, label: "Y" },
    ];
    const wires = [
      { id: "w1", points: [{ x: 128, y: 154 }, pinAt(good, cx, cy, "a")] },
      { id: "w2", points: [{ x: 128, y: 234 }, pinAt(good, cx, cy, "b")] },
      { id: "w3", points: [{ x: 128, y: 314 }, pinAt(good, cx, cy, "c")] },
      { id: "w4", points: [pinAt(good, cx, cy, "y"), { x: 560, y: 220 }] },
    ];
    const r = checkMission(m, comps as never[], wires as never[]);
    expect(r.ok, r.message).toBe(true);
  });

  it("UI coach", () => {
    expect(appSrcAll).toMatch(/Write majority SOP in CODE/);
    expect(appSrcAll).toMatch(/PLA_SOP_SOLUTION/);
  });
});
