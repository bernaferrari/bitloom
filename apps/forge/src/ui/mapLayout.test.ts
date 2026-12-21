// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { NODES, objectives, researchState } from "../game/research";
import { LEVELS } from "../game/levels";
import { getProgress } from "../state/storage";
import { puzzleNumberOf, puzzleSequence } from "../game/puzzleOrder";
import { anchorOf, chapterCount, chapterStops, layoutMap, nextStep, nodeChapters, puzzleNumber, tallies, type MapLayout, type StopState } from "./mapLayout";

beforeEach(() => localStorage.clear());

describe("Puzzle map layout", () => {
  it("puts every step in exactly one chapter and CPU programs with the CPU chapter", () => {
    const chapters = nodeChapters();
    expect(NODES.every((n) => chapters.has(n.id))).toBe(true);
    expect(chapters.get("pg-echo")).toBe(chapters.get("lv-decode"));
  });

  it("forks the road only where 2–3 puzzles are open, lowest number on the road, and rejoins below", () => {
    // Three open gates share one chapter. An open puzzle in the next chapter stays there.
    const open = new Set(["lv-and3", "lv-or", "lv-nor", "lv-gate"]);
    const done = new Set(["lv-wire", "lv-not", "lv-and"]);
    const state = (id: string): StopState => (done.has(id) ? "done" : open.has(id) ? "available" : "locked");
    const chapters = Array.from({ length: chapterCount() }, (_, i) => ({ index: i, expanded: i === 1 }));
    for (const [width, lanes] of [[1088, 3], [366, 2]] as const) {
      const map = layoutMap(width, chapters, { state, stuckAfter: "lv-and3", showAllLocked: () => true });
      const forked = map.items.filter((i) => i.kind === "stop" && i.lane);
      expect(forked.map((i) => i.kind === "stop" && i.stop.number)).toEqual([4, 5, 6].slice(0, lanes));
      expect(new Set(forked.map((i) => i.y)).size).toBe(1);
      // Up next stays on the road, the second lane to its right, a third to its left
      expect(forked[0]!.x).toBe(map.roadX);
      expect(forked[1]!.x).toBeGreaterThan(map.roadX);
      if (lanes === 3) expect(forked[2]!.x).toBeLessThan(map.roadX);
      // each extra lane leaves and returns on 45° diagonals
      for (const f of forked.slice(1)) {
        const id = f.kind === "stop" ? f.stop.node.id : "";
        const into = map.segments.find((s) => s.to === id)!.d;
        expect(into).toMatch(/ L/);
        const nums = into.match(/-?\d+(\.\d+)?/g)!.map(Number);
        // the L segment: from (x1, y1) to (x2, y2) with |dx| = |dy|
        const l = into.slice(into.indexOf(" L") + 2).trim().split(/[ A-Z]+/).map(Number);
        const before = into.slice(0, into.indexOf(" L")).match(/-?\d+(\.\d+)?/g)!.map(Number);
        const [x1, y1] = before.slice(-2);
        expect(Math.abs(Math.abs(l[0]! - x1!) - Math.abs(l[1]! - y1!))).toBeLessThan(0.5);
        expect(nums.length).toBeGreaterThan(4);
      }
      for (const f of forked) {
        const id = f.kind === "stop" ? f.stop.node.id : "";
        expect(map.segments.filter((s) => s.to === id)).toHaveLength(1);
        expect(map.segments.filter((s) => s.from === id)).toHaveLength(1);
      }
      // the rest of the chapter stays single-file on the road, and nothing is shown twice
      const stops = map.items.filter((i) => i.kind === "stop");
      expect(stops.filter((i) => !(i.kind === "stop" && i.lane)).every((i) => i.x === map.roadX)).toBe(true);
      expect(stops).toHaveLength(chapterStops(1).length);
      expect(map.items.filter((i) => i.kind === "stuck")).toHaveLength(1);
    }
    // one open puzzle: no fork
    const single = layoutMap(1088, chapters, { state: (id) => (id === "lv-not" ? "available" : id === "lv-wire" ? "done" : "locked") });
    expect(single.items.some((i) => i.kind === "stop" && i.lane)).toBe(false);
  });

  it("never runs the road through a title, a chip row or a signpost, at any width", () => {
    const open = new Set(["lv-and3", "lv-or", "lv-nor", "lv-gate"]);
    const state = (id: string): StopState => (["lv-wire", "lv-not", "lv-and"].includes(id) ? "done" : open.has(id) ? "available" : "locked");
    for (const width of [1088, 900, 366, 296]) {
      for (const quiet of [() => false, (id: string) => id.length % 2 === 0]) {
        const chapters = Array.from({ length: chapterCount() }, (_, i) => ({ index: i, expanded: i % 2 === 1 }));
        const map = layoutMap(width, chapters, { state, quiet, stuckAfter: "lv-and3" });
        const points = samples(map);
        for (const item of map.items) {
          const half = item.kind === "sign" ? item.height / 2 - 6 : item.kind === "stuck" || item.kind === "more" ? item.height / 2 - 4 : Math.min(item.height / 2 - 4, 34);
          const boxes = [item.text, ...(item.kind === "stop" && item.side ? [item.side] : [])];
          for (const b of boxes) {
            expect(b.left).toBeGreaterThanOrEqual(0);
            expect(b.left + b.width).toBeLessThanOrEqual(width);
            const hit = points.find((p) => p.x > b.left + 2 && p.x < b.left + b.width && Math.abs(p.y - item.y) < half);
            expect(hit, `${width} ${item.kind} ${item.kind === "stop" ? item.stop.node.id : ""}`).toBeUndefined();
          }
        }
      }
    }
  });

  it("folds a long locked run into one '+N more' row that unfolds on request", () => {
    const state = (id: string): StopState => (id === "lv-wire" || id === "lv-not" ? "done" : id === "lv-and" ? "available" : "locked");
    const chapters = Array.from({ length: chapterCount() }, (_, i) => ({ index: i, expanded: i === 1 }));
    const folded = layoutMap(1088, chapters, { state });
    const shown = folded.items.filter((i) => i.kind === "stop");
    const more = folded.items.filter((i) => i.kind === "more");
    // NOT (done), AND (open), then three locked puzzles, then the rest folded
    expect(shown.map((i) => (i.kind === "stop" ? i.stop.number : 0))).toEqual([2, 3, 4, 5, 6]);
    expect(more).toHaveLength(1);
    expect(more[0]!.kind === "more" && more[0]!.count).toBe(chapterStops(1).length - 5);
    expect(more[0]!.kind === "more" && more[0]!.toEnd).toBe(true);
    const all = layoutMap(1088, chapters, { state, showAllLocked: () => true });
    expect(all.items.filter((i) => i.kind === "more")).toHaveLength(0);
    expect(all.items.filter((i) => i.kind === "stop")).toHaveLength(chapterStops(1).length);
  });

  it("numbers puzzles in the order they unlock, one list for every screen", () => {
    const seq = puzzleSequence();
    expect(seq.map((s) => s.number)).toEqual(seq.map((_, i) => i + 1));
    expect(new Set(seq.map((s) => s.level.id)).size).toBe(LEVELS.length);
    const number = new Map(seq.map((s) => [s.id, s.number]));
    // everything a puzzle needs, through lessons, goals and orders, has a smaller number
    const needs = (id: string, seen = new Set<string>()): string[] =>
      NODES.find((n) => n.id === id)!.deps.flatMap((d) => {
        if (seen.has(d)) return [];
        seen.add(d);
        return d.startsWith("lv-") ? [d] : needs(d, seen);
      });
    for (const s of seq) for (const d of needs(s.id)) expect(number.get(d)!).toBeLessThan(s.number);
    // chapters never go backwards along the list, so a chapter's numbers are consecutive
    for (let i = 1; i < seq.length; i++) expect(seq[i]!.chapter).toBeGreaterThanOrEqual(seq[i - 1]!.chapter);
    for (let c = 0; c < chapterCount(); c++) {
      const nums = chapterStops(c).map((s) => s.number);
      nums.forEach((n, i) => i && expect(n).toBe(nums[i - 1]! + 1));
    }
    // the map, the top bar and Home read the same number
    for (const n of NODES.filter((x) => x.kind === "level")) expect(puzzleNumber(n)).toBe(puzzleNumberOf(n.ref));
    expect(puzzleNumberOf("wire")).toBe(1);
    expect(puzzleNumberOf("not")).toBe(2);
    // "Cut the path" needs the Pipelining lesson, which needs The ALU: the ALU comes first
    expect(puzzleNumberOf("alu")).toBeLessThan(puzzleNumberOf("pipe"));
    expect(nodeChapters().get("lv-alu")).toBe(nodeChapters().get("lv-pipe"));
  });

  it("puts every lesson, goal, order and program beside exactly one puzzle in its chapter", () => {
    const chapters = nodeChapters();
    const beside = Array.from({ length: chapterCount() }, (_, c) => chapterStops(c).flatMap((s) => s.satellites.map((x) => x.id))).flat();
    const others = NODES.filter((n) => n.kind !== "level");
    expect(beside.sort()).toEqual(others.map((n) => n.id).sort());
    for (const n of others) expect(chapters.get(n.id)).toBe(chapters.get(anchorOf(n.id)!));
    // the first steps sit with the first puzzle; programs sit with the CPU puzzle they lead into
    expect(anchorOf("tp-info")).toBe("lv-wire");
    expect(anchorOf("o-copy")).toBe("lv-wire");
    expect(anchorOf("pg-echo")).toBe("lv-decode");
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
    const chapters = Array.from({ length: chapterCount() }, (_, i) => tallies(state, i).level);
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

/** Points along every road segment (M, V, H, L, Q and C commands). */
function samples(map: MapLayout) {
  const out: { x: number; y: number }[] = [];
  for (const seg of map.segments) {
    const tokens = seg.d.match(/[MVHQCL]|-?\d+(\.\d+)?/g)!;
    let x = 0;
    let y = 0;
    for (let i = 0; i < tokens.length; ) {
      const cmd = tokens[i++];
      const num = () => Number(tokens[i++]);
      if (cmd === "M") {
        x = num();
        y = num();
      } else if (cmd === "V") {
        const y2 = num();
        for (let t = 0; t <= 1; t += 0.05) out.push({ x, y: y + (y2 - y) * t });
        y = y2;
      } else if (cmd === "L") {
        const [x2, y2] = [num(), num()];
        for (let t = 0; t <= 1; t += 0.01) out.push({ x: x + (x2 - x) * t, y: y + (y2 - y) * t });
        x = x2;
        y = y2;
      } else if (cmd === "H") {
        const x2 = num();
        for (let t = 0; t <= 1; t += 0.02) out.push({ x: x + (x2 - x) * t, y });
        x = x2;
      } else if (cmd === "Q") {
        const [x1, y1, x2, y2] = [num(), num(), num(), num()];
        for (let t = 0; t <= 1; t += 0.1) {
          const u = 1 - t;
          out.push({ x: u * u * x + 2 * u * t * x1 + t * t * x2, y: u * u * y + 2 * u * t * y1 + t * t * y2 });
        }
        x = x2;
        y = y2;
      } else {
        const [x1, y1, x2, y2, x3, y3] = [num(), num(), num(), num(), num(), num()];
        for (let t = 0; t <= 1; t += 0.02) {
          const u = 1 - t;
          out.push({
            x: u * u * u * x + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3,
            y: u * u * u * y + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3,
          });
        }
        x = x3;
        y = y3;
      }
    }
  }
  return out;
}
