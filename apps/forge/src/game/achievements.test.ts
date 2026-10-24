// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { LEVELS, levelById } from "./levels";
import { ACHIEVEMENTS, CPU_LEVEL, REPEAT_COPIES, achievementBus, boardAchievements, onlyNand, progressAchievements, readAchievements, solveAchievements, unlockAchievements, type Bests } from "./achievements";
import type { Circuit, Part } from "../model/types";

beforeEach(() => localStorage.clear());

const part = (id: string, kind: string, props: Part["props"] = {}): Part => ({ id, kind, x: 0, y: 0, rot: 0, props });
const board = (parts: Part[]): Circuit => ({ id: "c", name: "c", parts, wires: [], notes: [] });
const never = () => false;
const solve = (id: string, gates: number, extra: Partial<Parameters<typeof solveAchievements>[0]> = {}, bests: Bests = { [id]: { best: gates } }) =>
  solveAchievements({ level: levelById(id)!, gates, critical: 3, ps: 40, circuit: board([part("n", "nand")]), ...extra }, bests, never);

describe("achievements", () => {
  it("is a small set of about twelve, each with a title, a detail and a mark", () => {
    expect(ACHIEVEMENTS.length).toBe(12);
    expect(new Set(ACHIEVEMENTS.map((a) => a.id)).size).toBe(12);
    for (const a of ACHIEVEMENTS) {
      expect(a.title.en && a.title.pt && a.detail.en && a.detail.pt, a.id).toBeTruthy();
      expect([...a.mark].length, a.id).toBeLessThanOrEqual(4);
    }
  });

  it("par, beat and improve follow the score, exactly like the stars", () => {
    const par = levelById("xor")!.par;
    expect(solve("xor", par)).toContain("par");
    expect(solve("xor", par)).not.toContain("beat");
    expect(solve("xor", par - 1)).toContain("beat");
    expect(solve("xor", par + 1)).not.toContain("par");
    expect(solve("xor", 6, { previousBest: 7 })).toContain("improve");
    expect(solve("xor", 7, { previousBest: 7 })).not.toContain("improve");
    expect(solve("xor", 7)).not.toContain("improve");
  });

  it("only NAND counts where other gates were offered, and only with nothing but NAND", () => {
    const nands = board([part("a", "switch"), part("n1", "nand"), part("n2", "nand"), part("y", "led")]);
    expect(onlyNand(nands)).toBe(true);
    expect(onlyNand(board([part("n1", "nand"), part("x", "xor")]))).toBe(false);
    expect(onlyNand(board([part("n1", "nand"), part("c", "chip", { circuit: "chip_xor" })]))).toBe(false);
    expect(onlyNand(board([part("a", "switch")]))).toBe(false);
    // xor's puzzle only offers NAND: no credit; carry4 offers AND/OR/XOR too
    expect(solve("xor", 4, { circuit: nands })).not.toContain("onlyNand");
    expect(solve("carry4", 3, { circuit: nands })).toContain("onlyNand");
  });

  it("a CPU under 1 ns is measured on the Mini Beta's clock period", () => {
    expect(solve(CPU_LEVEL, 40, { ps: 999 })).toContain("fastCpu");
    expect(solve(CPU_LEVEL, 40, { ps: 1000 })).not.toContain("fastCpu");
    expect(solve("xor", 4, { ps: 10 })).not.toContain("fastCpu");
  });

  it("progress rules: 25 puzzles, 10 without hints, and every Logic from NAND puzzle at par", () => {
    const all: Bests = Object.fromEntries(LEVELS.map((l) => [l.id, { best: l.par }]));
    expect(progressAchievements(all, never)).toEqual(expect.arrayContaining(["first", "solve25", "unaided", "nandSweep", "par"]));
    expect(progressAchievements(all, () => true)).not.toContain("unaided");
    const nand = LEVELS.filter((l) => l.chapter === 1);
    const oneOver: Bests = { ...all, [nand[3]!.id]: { best: nand[3]!.par + 1 } };
    expect(progressAchievements(oneOver, never)).not.toContain("nandSweep");
    const few: Bests = Object.fromEntries(LEVELS.slice(0, 24).map((l) => [l.id, { best: 99 }]));
    expect(progressAchievements(few, never)).not.toContain("solve25");
    expect(progressAchievements({}, never)).toEqual([]);
  });

  it("board rules: a chip at version 3, and 32 copies of one chip", () => {
    const chip = (v: number): Circuit => ({ ...board([]), id: "chip_a", isChip: true, versions: Array.from({ length: v }, (_, i) => ({ v: i + 1, at: 0, gates: 1, ps: 1, um2: 1 })) });
    expect(boardAchievements({ circuits: { a: chip(2) } })).toEqual([]);
    expect(boardAchievements({ circuits: { a: chip(3) } })).toContain("chipV3");
    const copies = (n: number) => board(Array.from({ length: n }, (_, i) => part(`c${i}`, "chip", { circuit: "chip_a" })));
    expect(boardAchievements({ circuits: { m: copies(REPEAT_COPIES - 1) } })).not.toContain("repeat32");
    expect(boardAchievements({ circuits: { m: copies(REPEAT_COPIES) } })).toContain("repeat32");
  });

  it("unlocks once, persists on this device and announces each new one", () => {
    const seen: (string | null)[] = [];
    const off = achievementBus.subscribe(() => seen.push(achievementBus.get().last));
    expect(unlockAchievements(["first", "par"], 5)).toEqual(["first", "par"]);
    expect(unlockAchievements(["par", "beat"], 6)).toEqual(["beat"]);
    expect(readAchievements()).toEqual({ first: 5, par: 5, beat: 6 });
    expect(JSON.parse(localStorage.getItem("forge:achievements")!)).toEqual({ first: 5, par: 5, beat: 6 });
    expect(seen).toEqual(["first", "par", "beat"]);
    off();
  });
});
