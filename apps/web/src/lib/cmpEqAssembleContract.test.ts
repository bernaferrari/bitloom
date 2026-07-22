
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkMission, missionById } from "./missions";
import { cmpEqBridgeSegments } from "./firstHour";

const here = dirname(fileURLToPath(import.meta.url));
const appSrc = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const appSrcCoach = readFileSync(join(here, "./coachCta.ts"), "utf8");
// include coach CTAs
const appSrcAll = appSrc + "\n" + appSrcCoach;


describe("sf.cmp-eq stranger assemble", () => {
  it("direct C-XNOR geometry clears", () => {
    const comps = [
      { id: "a", typeId: "C-INPUT", x: 160, y: 200, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 160, y: 280, label: "B" },
      { id: "g", typeId: "C-XNOR", x: 340, y: 220 },
      { id: "y", typeId: "C-OUTPUT", x: 620, y: 230, label: "Y" },
    ];
    const segs = cmpEqBridgeSegments(comps)!;
    const wires = [segs.aToXor, segs.bToXor, segs.notToY].map((pts, i) => ({
      id: `w${i}`,
      points: pts.flatMap((p) => [p.x, p.y]),
    }));
    const r = checkMission(missionById("sf.cmp-eq")!, comps as never[], wires as never[]);
    expect(r.ok, r.message).toBe(true);
  });

  it("XOR+NOT geometry clears", () => {
    const comps = [
      { id: "a", typeId: "C-INPUT", x: 160, y: 200, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 160, y: 280, label: "B" },
      { id: "x", typeId: "C-XOR", x: 340, y: 220 },
      { id: "n", typeId: "C-NOT", x: 480, y: 230 },
      { id: "y", typeId: "C-OUTPUT", x: 620, y: 230, label: "Y" },
    ];
    const segs = cmpEqBridgeSegments(comps)!;
    const wires = [
      segs.aToXor,
      segs.bToXor,
      segs.xorToNot,
      segs.notToY,
    ].map((pts, i) => ({ id: `w${i}`, points: pts.flatMap((p) => [p.x, p.y]) }));
    const r = checkMission(missionById("sf.cmp-eq")!, comps as never[], wires as never[]);
    expect(r.ok, r.message).toBe(true);
  });

  it("UI", () => {
    expect(appSrcAll).toMatch(/Build equality · lock Y=1/);
    expect(appSrcAll).toMatch(/Build full-adder · lock Sum=0 Cout=0|Assemble textbook full-adder/);
    expect(appSrcAll).toMatch(/mid === "sf\.full-add"/);
    expect(appSrcAll).toMatch(/mid === "sf\.cmp-eq"/);
  });
});
