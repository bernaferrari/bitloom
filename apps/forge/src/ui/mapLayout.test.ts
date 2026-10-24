// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { NODES, objectives, researchState } from "../game/research";
import { LEVELS } from "../game/levels";
import { getProgress } from "../state/storage";
import { layoutChapter, nextStep, nodeChapters, puzzleNumber, tallies } from "./mapLayout";

beforeEach(() => localStorage.clear());

const card = { w: 180, h: 80, gapX: 16, gapY: 36 };

describe("Puzzle map layout", () => {
  it("puts every step in exactly one chapter and CPU programs with the CPU chapter", () => {
    const chapters = nodeChapters();
    expect(NODES.every((n) => chapters.has(n.id))).toBe(true);
    expect(chapters.get("pg-echo")).toBe(chapters.get("lv-decode"));
  });

  it("never overlaps cards and keeps rows inside the lane", () => {
    for (const width of [1100, 340]) {
      for (let c = 0; c < 8; c++) {
        const layout = layoutChapter(c, width, card);
        for (const a of layout.nodes) {
          expect(a.x + card.w).toBeLessThanOrEqual(Math.max(width, card.w));
          for (const b of layout.nodes)
            if (a !== b)
              expect(
                Math.abs(a.x - b.x) >= card.w || Math.abs(a.y - b.y) >= card.h,
              ).toBe(true);
        }
      }
    }
  });

  it("points a newcomer at the first wire", () => {
    expect(nextStep(researchState(), objectives(3))?.id).toBe("lv-wire");
  });

  it("counts puzzles one way everywhere: the map's total is Home's LEVELS, lessons and orders apart", () => {
    const solved = LEVELS.slice(0, 7);
    localStorage.setItem("forge:progress", JSON.stringify(Object.fromEntries(solved.map((l) => [l.id, { best: 9, solvedAt: 1, main: "m", circuits: {} }]))));
    const state = researchState();
    const all = tallies(state);
    // Home: LEVELS solved / LEVELS.length
    const progress = getProgress();
    expect(all.level).toEqual({ done: LEVELS.filter((l) => progress[l.id]).length, total: LEVELS.length });
    expect(all.level.total).toBeLessThan(NODES.length);
    expect(all.topic.total).toBe(NODES.filter((n) => n.kind === "topic").length);
    expect(all.order.total).toBe(NODES.filter((n) => n.kind === "order").length);
    // the chapters add up to the same puzzles
    const chapters = Array.from({ length: 8 }, (_, i) => tallies(state, i).level);
    expect(chapters.reduce((n, c) => n + c.total, 0)).toBe(LEVELS.length);
    expect(chapters.reduce((n, c) => n + c.done, 0)).toBe(7);
  });

  it("'Up next' is an open puzzle whenever one is open, never a workshop order", () => {
    localStorage.setItem("forge:progress", JSON.stringify({ wire: { best: 0, solvedAt: 1, main: "m", circuits: {} } }));
    const state = researchState();
    const objs = objectives(3);
    expect(objs[0]?.kind).toBe("order"); // the objectives list does lead with the factory
    const next = nextStep(state, objs)!;
    expect(next.kind).toBe("level");
    const open = NODES.filter((n) => n.kind === "level" && state.get(n.id) === "available");
    expect(Math.min(...open.map(puzzleNumber))).toBe(puzzleNumber(next));
  });

  it("with no puzzle open, points at the step that unlocks the next puzzle before any order", () => {
    const state = new Map(NODES.map((n) => [n.id, n.kind === "level" ? "locked" : "done"] as [string, string]));
    const blocked = NODES.find((n) => n.kind === "level" && n.deps.some((d) => !d.startsWith("lv-")))!;
    const gate = blocked.deps.find((d) => !d.startsWith("lv-"))!;
    state.set(gate, "available");
    const order = NODES.find((n) => n.kind === "order")!;
    state.set(order.id, "available");
    expect(nextStep(state, [order])?.id).toBe(gate);
    // nothing leads to a puzzle: then the first objective
    state.set(gate, "done");
    expect(nextStep(state, [order])?.id).toBe(order.id);
  });
});
