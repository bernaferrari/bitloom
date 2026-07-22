
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkMission, missionById } from "./missions";
import {
  andTextbookPlan,
  muxTextbookPlan,
  halfAddTextbookPlan,
  needsAndAssemble,
  needsMuxAssemble,
  needsHalfAddAssemble,
} from "./firstHour";

const here = dirname(fileURLToPath(import.meta.url));
const appSrc = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const appSrcCoach = readFileSync(join(here, "./coachCta.ts"), "utf8");
// include coach CTAs
const appSrcAll = appSrc + "\n" + appSrcCoach;


describe("early cert stranger assemble", () => {
  it("AND plan clears", () => {
    const io = [
      { id: "a", typeId: "C-INPUT", x: 200, y: 200, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 200, y: 280, label: "B" },
      { id: "y", typeId: "C-OUTPUT", x: 480, y: 240, label: "Y" },
    ];
    expect(needsAndAssemble("sf.and", io, [])).toBe(true);
    const p0 = andTextbookPlan(io)!;
    const and = { id: "g", typeId: "C-AND", x: p0.places[0]!.x, y: p0.places[0]!.y };
    const p = andTextbookPlan([...io, and])!;
    const wires = p.wires.map((pts, i) => ({ id: `w${i}`, points: pts.flatMap((q) => [q.x, q.y]) }));
    expect(checkMission(missionById("sf.and")!, [...io, and] as never[], wires as never[]).ok).toBe(true);
  });

  it("MUX and half-add plans clear", () => {
    const muxIo = [
      { id: "a", typeId: "C-INPUT", x: 160, y: 180, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 160, y: 240, label: "B" },
      { id: "s", typeId: "C-INPUT", x: 160, y: 300, label: "S" },
      { id: "y", typeId: "C-OUTPUT", x: 520, y: 230, label: "Y" },
    ];
    expect(needsMuxAssemble("sf.mux21", muxIo, [])).toBe(true);
    const mp0 = muxTextbookPlan(muxIo)!;
    const mux = { id: "m", typeId: "C-MUX2", x: mp0.places[0]!.x, y: mp0.places[0]!.y };
    const mp = muxTextbookPlan([...muxIo, mux])!;
    const mw = mp.wires.map((pts, i) => ({ id: `w${i}`, points: pts.flatMap((q) => [q.x, q.y]) }));
    expect(checkMission(missionById("sf.mux21")!, [...muxIo, mux] as never[], mw as never[]).ok).toBe(true);

    const hIo = [
      { id: "a", typeId: "C-INPUT", x: 180, y: 200, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 180, y: 300, label: "B" },
      { id: "s", typeId: "C-OUTPUT", x: 520, y: 200, label: "SUM" },
      { id: "c", typeId: "C-OUTPUT", x: 520, y: 300, label: "CARRY" },
    ];
    expect(needsHalfAddAssemble("sf.half-add", hIo, [])).toBe(true);
    const hp0 = halfAddTextbookPlan(hIo)!;
    const gates = hp0.places.map((p, i) => ({ id: `g${i}`, ...p }));
    const hp = halfAddTextbookPlan([...hIo, ...gates])!;
    const hw = hp.wires.map((pts, i) => ({ id: `w${i}`, points: pts.flatMap((q) => [q.x, q.y]) }));
    expect(checkMission(missionById("sf.half-add")!, [...hIo, ...gates] as never[], hw as never[]).ok).toBe(true);
  });

  it("UI", () => {
    expect(appSrcAll).toMatch(/Build AND · lock Y=0/);
    expect(appSrcAll).toMatch(/Build MUX · lock Y=0/);
    expect(appSrcAll).toMatch(/Build half-adder · lock/);
    expect(appSrcAll).toMatch(/andTextbookPlan/);
    expect(appSrcAll).toMatch(/muxTextbookPlan/);
    expect(appSrcAll).toMatch(/halfAddTextbookPlan/);
  });
});
