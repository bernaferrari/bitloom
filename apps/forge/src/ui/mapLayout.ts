import { levelById } from "../game/levels";
import { milestones } from "../game/machineMilestones";
import { NODES, nodeById, type ResearchNode } from "../game/research";
import { puzzleNumberOf, puzzleSequence } from "../game/puzzleOrder";

/**
 * Puzzle map presentation. Each chapter is one road of puzzles in play order (game/puzzleOrder);
 * lessons, workshop goals, orders and CPU programs are small satellites beside the puzzle that
 * opens them. Unlock rules stay in game/research.
 */

const SATELLITE_ORDER: Record<ResearchNode["kind"], number> = { level: 0, topic: 1, milestone: 2, order: 3, program: 4 };

let anchors: Map<string, string> | null = null;

/** The puzzle each non-puzzle step sits beside, by node id. */
function anchorMap(): Map<string, string> {
  if (anchors) return anchors;
  const seq = puzzleSequence();
  const numberOfId = new Map(seq.map((s) => [s.id, s.number]));
  const idOfNumber = new Map(seq.map((s) => [s.number, s.id]));
  const children = new Map<string, ResearchNode[]>();
  for (const n of NODES) for (const d of n.deps) children.set(d, [...(children.get(d) ?? []), n]);

  // The puzzle that opens a step: the latest puzzle it needs, through any chain of lessons and orders.
  const opener = new Map<string, number>();
  const openedBy = (n: ResearchNode): number => {
    const known = opener.get(n.id);
    if (known !== undefined) return known;
    let best = 1;
    for (const d of n.deps) {
      const dep = nodeById(d);
      if (!dep) continue;
      best = Math.max(best, dep.kind === "level" ? (numberOfId.get(dep.id) ?? 1) : openedBy(dep));
    }
    opener.set(n.id, best);
    return best;
  };
  // The first puzzle a step leads into (programs belong with the CPU they are written for).
  const leadsInto = (id: string, seen = new Set<string>()): number | undefined => {
    let best: number | undefined;
    for (const child of children.get(id) ?? []) {
      if (seen.has(child.id)) continue;
      seen.add(child.id);
      const c = child.kind === "level" ? numberOfId.get(child.id) : leadsInto(child.id, seen);
      if (c !== undefined) best = best === undefined ? c : Math.min(best, c);
    }
    return best;
  };

  anchors = new Map();
  for (const n of NODES) {
    if (n.kind === "level") continue;
    const number = (n.kind === "program" ? leadsInto(n.id) : undefined) ?? openedBy(n);
    anchors.set(n.id, idOfNumber.get(number)!);
  }
  return anchors;
}

/** The puzzle (node id) a lesson, goal, order or program is shown beside. */
export function anchorOf(nodeId: string): string | undefined {
  return anchorMap().get(nodeId);
}

let cached: Map<string, number> | null = null;

/** The chapter (0-based, as in machineChapters) each map node is shown in. */
export function nodeChapters(): Map<string, number> {
  if (cached) return cached;
  const chapter = new Map<string, number>();
  for (const s of puzzleSequence()) chapter.set(s.id, s.chapter);
  for (const n of NODES) {
    if (n.kind === "level") continue;
    chapter.set(n.id, chapter.get(anchorOf(n.id)!) ?? 0);
  }
  cached = chapter;
  return chapter;
}

export const chapterCount = () => milestones.length;

/** A puzzle's number, as shown in the editor ("Puzzle 4"), on Home and on the map; 0 for other steps. */
export function puzzleNumber(n: ResearchNode): number {
  return n.kind === "level" ? puzzleNumberOf(n.ref) : 0;
}

export interface ChapterStop {
  node: ResearchNode;
  number: number;
  /** Lessons, workshop goals, orders and programs this puzzle opens. */
  satellites: ResearchNode[];
}

/** One chapter's puzzles in play order, each with the steps that sit beside it. */
export function chapterStops(index: number): ChapterStop[] {
  const map = anchorMap();
  const byAnchor = new Map<string, ResearchNode[]>();
  for (const n of NODES) {
    const a = map.get(n.id);
    if (a) byAnchor.set(a, [...(byAnchor.get(a) ?? []), n]);
  }
  return puzzleSequence()
    .filter((s) => s.chapter === index)
    .map((s) => ({
      node: nodeById(s.id)!,
      number: s.number,
      satellites: (byAnchor.get(s.id) ?? []).sort(
        (a, b) => SATELLITE_ORDER[a.kind] - SATELLITE_ORDER[b.kind] || NODES.indexOf(a) - NODES.indexOf(b),
      ),
    }));
}

export type PathMode = "band" | "column";
export type StopState = "done" | "available" | "locked";

/** A chapter on the map road: its signpost, and its puzzles when it is open. */
export interface MapChapter {
  index: number;
  expanded: boolean;
}

interface Placed {
  /** Centre of the node (a puzzle, or a chapter's signpost badge) on the road. */
  x: number;
  y: number;
  height: number;
  /** The title block beside the node, never over the road. */
  text: { left: number; width: number };
}
export type MapItem =
  | (Placed & { kind: "sign"; chapter: number; expanded: boolean })
  | (Placed & {
      kind: "stop";
      stop: ChapterStop;
      quiet: boolean;
      /** Set when the stop is one of 2–3 open puzzles shown side by side. */
      lane?: { index: number; count: number };
      /** Satellite chips on the other side of the road (wide screens). */
      side?: { left: number; width: number };
    })
  | (Placed & { kind: "stuck"; chapter: number })
  /** A long run of locked puzzles, folded into one quiet row. */
  | (Placed & { kind: "more"; chapter: number; count: number; toEnd: boolean });

export interface MapSegment {
  /** Road point ids: a node id, `sign:<chapter>` or `more:<chapter>`. */
  from: string;
  to: string;
  d: string;
}

export interface MapLayout {
  mode: PathMode;
  items: MapItem[];
  segments: MapSegment[];
  width: number;
  height: number;
  /** Where the road runs. */
  roadX: number;
}

/** Below this width the road is a single column at the left edge; above it, a band with chips on both sides. */
export const BAND_MIN_WIDTH = 720;
/** Half the width of the slot a node sits in; titles start right after it. */
export const NODE_SLOT: Record<PathMode, number> = { band: 36, column: 28 };
export const ROW = {
  band: { sign: 120, signCompact: 52, stop: 76, quiet: 40, stuck: 64, more: 40 },
  column: { sign: 128, signCompact: 52, stop: 88, quiet: 40, stuck: 92, more: 40 },
} as const;
/**
 * A fork, drawn like a metro map: each extra lane leaves the road on a 45° diagonal with rounded
 * corners, runs straight down past its puzzle, and returns on a 45° diagonal. `LANE_GAP` is both the
 * sideways step and (at 45°) the height of each diagonal.
 */
export const MAX_LANES: Record<PathMode, number> = { band: 3, column: 2 };
export const LANE_GAP: Record<PathMode, number> = { band: 184, column: 156 };
/** Straight road above and below a lane's puzzle, between the diagonals. */
const LANE_RUN = { above: 28, below: 32 };
/** How far each rounded corner reaches along the road. */
const CORNER = 12;
const TEXT_MAX = 420;
/** A run of locked puzzles longer than this folds into one "+N more" row. */
export const LOCKED_SHOWN = 3;

export const signId = (chapter: number) => `sign:${chapter}`;
export const moreId = (chapter: number) => `more:${chapter}`;

/** From (x1, y1) down to (x2, y2): vertical at both ends, so it never runs sideways past a title. */
function curve(x1: number, y1: number, x2: number, y2: number) {
  if (x1 === x2) return ` V${y2}`;
  const m = (y2 - y1) / 2;
  return ` C${x1} ${y1 + m} ${x2} ${y2 - m} ${x2} ${y2}`;
}

/** Vertical at x1 until y1, a rounded turn onto 45°, the diagonal, a rounded turn back to vertical at x2. */
function diagonal(x1: number, y1: number, x2: number) {
  const dx = x2 - x1;
  const s = Math.sign(dx);
  const y2 = y1 + Math.abs(dx);
  const k = Math.round((CORNER / Math.SQRT2) * 10) / 10;
  return ` V${y1 - CORNER} Q${x1} ${y1} ${x1 + s * k} ${y1 + k} L${x2 - s * k} ${y2 - k} Q${x2} ${y2} ${x2} ${y2 + CORNER}`;
}

interface Tail {
  id: string;
  x: number;
  y: number;
  /** A fork lane: runs straight down to `merge`, then takes a diagonal back onto the road. */
  merge?: number;
}

/**
 * The whole map as one road from the first chapter's signpost to the last. Open chapters show their
 * puzzles in play order; where 2–3 puzzles are open at once the road forks into parallel lanes
 * (Up next stays on the road, the next one to its right, a third to its left) and joins again below.
 * Solved and locked stretches stay single-file, and a long locked run folds into one row. Every title
 * sits beside its node and the road only turns between rows, so it never crosses text.
 */
export function layoutMap(
  width: number,
  chapters: MapChapter[],
  opts: {
    state: (id: string) => StopState;
    /** A locked puzzle with nothing beside it gets a short row. */
    quiet?: (id: string) => boolean;
    /** Leave a "Stuck? Try one of these" row after the row holding this puzzle. */
    stuckAfter?: string;
    /** Show every locked puzzle in this chapter instead of folding long runs. */
    showAllLocked?: (chapter: number) => boolean;
  },
): MapLayout {
  const mode: PathMode = width >= BAND_MIN_WIDTH ? "band" : "column";
  // At phone widths the longest translated chapter names wrap onto a
  // second line. Keep the text and the road on the same row height.
  const rows = width < 360 ? { ...ROW.column, sign: 164, signCompact: 68 } : ROW[mode];
  const slot = NODE_SLOT[mode];
  const gap = LANE_GAP[mode];
  // The road sits a little left of centre so titles (right) and chips (left) balance around it.
  const roadX = mode === "band" ? Math.max(gap + slot + 40, Math.min(520, Math.round(width * 0.45))) : slot;
  const quiet = opts.quiet ?? (() => false);
  const items: MapItem[] = [];
  const segments: MapSegment[] = [];
  const textRight = (x: number) => ({ left: x + slot, width: Math.min(TEXT_MAX, width - x - slot) });
  const sideLeft = () => (mode === "band" ? { left: 0, width: roadX - slot - 8 } : undefined);
  let tails: Tail[] = [];
  let top = 0;

  /** Bring every open end of the road to a point on the road. */
  const reach = (id: string, y: number) => {
    for (const t of tails) {
      const d =
        t.merge !== undefined && t.x !== roadX
          ? `M${t.x} ${t.y}${diagonal(t.x, t.merge, roadX)} V${y}`
          : `M${t.x} ${t.y}${curve(t.x, t.y, roadX, y)}`;
      segments.push({ from: t.id, to: id, d });
    }
    tails = [{ id, x: roadX, y }];
  };
  const stuckRow = (chapter: number) => {
    const h = rows.stuck;
    items.push({ kind: "stuck", chapter, x: roadX, y: top + h / 2, height: h, text: textRight(roadX) });
    top += h;
  };

  for (const ch of chapters) {
    const h = ch.expanded ? rows.sign : rows.signCompact;
    const y = top + h / 2;
    items.push({ kind: "sign", chapter: ch.index, expanded: ch.expanded, x: roadX, y, height: h, text: textRight(roadX) });
    reach(signId(ch.index), y);
    top += h;
    if (!ch.expanded) continue;

    const stops = chapterStops(ch.index);
    const open = stops.filter((s) => opts.state(s.node.id) === "available");
    const fork = open.length >= 2 ? open.slice(0, MAX_LANES[mode]) : [];
    const forkIds = new Set(fork.map((s) => s.node.id));
    const fold = !opts.showAllLocked?.(ch.index);
    const line = stops.filter((s) => !forkIds.has(s.node.id) || s === fork[0]);
    let lockedRun = 0;
    for (let i = 0; i < line.length; i++) {
      const s = line[i]!;
      if (s === fork[0]) {
        lockedRun = 0;
        // Up next on the road; the second lane to the right, a third to the left.
        const xs = fork.map((_, j) => roadX + (j === 0 ? 0 : j === 1 ? gap : -gap));
        const laneY = top + gap + LANE_RUN.above;
        const merge = laneY + LANE_RUN.below;
        const joinY = merge + gap;
        const from = tails;
        const lanes: Tail[] = fork.map((f, j) => {
          const x = xs[j]!;
          // A title stops short of the next puzzle on its right: the "or try" node (20 px half-width)
          // after Up next, or Up next's node (22 px half-width) after the left lane.
          const rightEdge = j === 0 ? roadX + gap - 32 : j === 2 ? roadX - 34 : width;
          const leftLane = xs.length > 2;
          items.push({
            kind: "stop",
            stop: f,
            quiet: false,
            lane: { index: j, count: fork.length },
            x,
            y: laneY,
            height: joinY - top,
            text: { left: x + slot, width: Math.min(TEXT_MAX, rightEdge - x - slot) },
            side: j === 0 && !leftLane ? sideLeft() : undefined,
          });
          const route = x === roadX ? ` V${laneY}` : `${diagonal(roadX, top, x)} V${laneY}`;
          for (const t of from) segments.push({ from: t.id, to: f.node.id, d: `M${t.x} ${t.y}${route}` });
          return { id: f.node.id, x, y: laneY, merge };
        });
        tails = lanes;
        top = joinY;
        if (opts.stuckAfter && forkIds.has(opts.stuckAfter)) stuckRow(ch.index);
        continue;
      }
      const locked = opts.state(s.node.id) === "locked";
      lockedRun = locked ? lockedRun + 1 : 0;
      if (fold && locked && lockedRun > LOCKED_SHOWN) {
        // Fold the rest of this locked run into one quiet row.
        let end = i;
        while (end < line.length && opts.state(line[end]!.node.id) === "locked") end++;
        const hm = rows.more;
        const ym = top + hm / 2;
        items.push({
          kind: "more",
          chapter: ch.index,
          count: end - i,
          toEnd: end === line.length,
          x: roadX,
          y: ym,
          height: hm,
          text: textRight(roadX),
        });
        reach(moreId(ch.index), ym);
        top += hm;
        i = end - 1;
        continue;
      }
      const isQuiet = quiet(s.node.id);
      const h2 = isQuiet ? rows.quiet : rows.stop;
      const y2 = top + h2 / 2;
      items.push({ kind: "stop", stop: s, quiet: isQuiet, x: roadX, y: y2, height: h2, text: textRight(roadX), side: sideLeft() });
      reach(s.node.id, y2);
      top += h2;
      if (opts.stuckAfter === s.node.id) stuckRow(ch.index);
    }
  }
  return { mode, items, segments, width, height: top, roadX };

}

/**
 * The single step Home, the map and a solved puzzle's "Next" button all point at: the
 * lowest-numbered open puzzle. With none open, the open step that unlocks the next puzzle (a
 * lesson or a workshop goal it needs), and only then the first objective (orders included).
 */
export function nextStep(
  state: Map<string, string>,
  objectives: ResearchNode[],
): ResearchNode | undefined {
  const puzzles = puzzleSequence().map((s) => nodeById(s.id)!);
  const open = puzzles.find((n) => state.get(n.id) === "available");
  if (open) return open;
  for (const p of puzzles) {
    if (state.get(p.id) !== "locked") continue;
    const gate = p.deps.map((d) => nodeById(d)).find((d) => d && state.get(d.id) === "available");
    if (gate) return gate;
  }
  return objectives[0];
}

export type Tally = { done: number; total: number };

/**
 * One way to count, on every screen: puzzles are the campaign's puzzles (LEVELS), and the other
 * steps on the map (lessons, workshop goals, orders, CPU programs) are counted on their own.
 * Pass `chapter` to count one chapter of the map.
 */
export function tallies(state: Map<string, string>, chapter?: number): Record<ResearchNode["kind"], Tally> {
  const of = chapter === undefined ? null : nodeChapters();
  const out = { level: { done: 0, total: 0 }, topic: { done: 0, total: 0 }, milestone: { done: 0, total: 0 }, order: { done: 0, total: 0 }, program: { done: 0, total: 0 } };
  for (const n of NODES) {
    if (of && of.get(n.id) !== chapter) continue;
    if (n.kind === "level" && !levelById(n.ref)) continue;
    const t = out[n.kind];
    t.total++;
    if (state.get(n.id) === "done") t.done++;
  }
  return out;
}

