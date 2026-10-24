import { CHAPTERS, LEVELS, levelById } from "../game/levels";
import { NODES, nodeById, type ResearchNode } from "../game/research";

/**
 * Puzzle map presentation: every step belongs to one chapter, and inside a chapter it sits one
 * row below its deepest prerequisite from the same chapter. Unlock rules stay in game/research.
 */

let cached: Map<string, number> | null = null;

/** The chapter (0-based, as in CHAPTERS) each map node is shown in. */
export function nodeChapters(): Map<string, number> {
  if (cached) return cached;
  const chapter = new Map<string, number>();
  const children = new Map<string, ResearchNode[]>();
  for (const n of NODES) for (const d of n.deps) children.set(d, [...(children.get(d) ?? []), n]);
  const fromDeps = (n: ResearchNode): number => {
    const known = chapter.get(n.id);
    if (known !== undefined) return known;
    let c = 0;
    if (n.kind === "level") c = levelById(n.ref)?.chapter ?? 0;
    else c = Math.max(0, ...n.deps.map((d) => fromDeps(nodeById(d)!)));
    chapter.set(n.id, c);
    return c;
  };
  for (const n of NODES) fromDeps(n);
  // Programs belong with the CPU they are written for: the first puzzle they lead into.
  const leadsInto = (id: string, seen = new Set<string>()): number | undefined => {
    let best: number | undefined;
    for (const child of children.get(id) ?? []) {
      if (seen.has(child.id)) continue;
      seen.add(child.id);
      const c = child.kind === "level" ? chapter.get(child.id) : leadsInto(child.id, seen);
      if (c !== undefined) best = best === undefined ? c : Math.min(best, c);
    }
    return best;
  };
  for (const n of NODES) {
    if (n.kind !== "program") continue;
    const ahead = leadsInto(n.id);
    if (ahead !== undefined && ahead > chapter.get(n.id)!) chapter.set(n.id, ahead);
  }
  cached = chapter;
  return chapter;
}

export const chapterCount = () => CHAPTERS.en.length;

export interface PlacedNode {
  node: ResearchNode;
  x: number;
  y: number;
}
export interface ChapterLayout {
  index: number;
  nodes: PlacedNode[];
  edges: { from: string; to: string; d: string }[];
  width: number;
  height: number;
}

/** Rows of cards that fit `width`, with right-angle connectors between rows. */
export function layoutChapter(
  index: number,
  width: number,
  card: { w: number; h: number; gapX: number; gapY: number },
): ChapterLayout {
  const chapters = nodeChapters();
  const members = NODES.filter((n) => chapters.get(n.id) === index);
  const inChapter = new Set(members.map((n) => n.id));
  const depth = new Map<string, number>();
  const depthOf = (n: ResearchNode): number => {
    const known = depth.get(n.id);
    if (known !== undefined) return known;
    const local = n.deps.filter((d) => inChapter.has(d));
    const v = local.length ? 1 + Math.max(...local.map((d) => depthOf(nodeById(d)!))) : 0;
    depth.set(n.id, v);
    return v;
  };
  members.forEach(depthOf);
  const kindOrder: Record<string, number> = { level: 0, program: 1, milestone: 2, topic: 3, order: 4 };
  const perRow = Math.max(1, Math.floor((width + card.gapX) / (card.w + card.gapX)));
  const pos = new Map<string, { x: number; y: number }>();
  const rows = Math.max(-1, ...members.map((n) => depth.get(n.id)!)) + 1;
  let y = 0;
  for (let r = 0; r < rows; r++) {
    const row = members.filter((n) => depth.get(n.id) === r);
    const parentX = (n: ResearchNode) => {
      const xs = n.deps.map((d) => pos.get(d)?.x).filter((x): x is number => x !== undefined);
      return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : Infinity;
    };
    row.sort(
      (a, b) =>
        parentX(a) - parentX(b) ||
        kindOrder[a.kind]! - kindOrder[b.kind]! ||
        NODES.indexOf(a) - NODES.indexOf(b),
    );
    for (let start = 0; start < row.length; start += perRow) {
      const line = row.slice(start, start + perRow);
      const used = line.length * card.w + (line.length - 1) * card.gapX;
      const x0 = Math.max(0, (width - used) / 2);
      line.forEach((n, i) => pos.set(n.id, { x: x0 + i * (card.w + card.gapX), y }));
      y += card.h + card.gapY;
    }
  }
  const height = Math.max(0, y - card.gapY);
  const edges: ChapterLayout["edges"] = [];
  for (const n of members) {
    const b = pos.get(n.id)!;
    for (const d of n.deps) {
      const a = pos.get(d);
      if (!a) continue;
      const x1 = a.x + card.w / 2;
      const y1 = a.y + card.h;
      const x2 = b.x + card.w / 2;
      const y2 = b.y;
      if (y2 <= y1) continue;
      edges.push({ from: d, to: n.id, d: elbow(x1, y1, x2, y2, y2 - card.gapY / 2) });
    }
  }
  return {
    index,
    nodes: members.map((node) => ({ node, ...pos.get(node.id)! })),
    edges,
    width,
    height,
  };
}

/** Down, across, down: a wire with rounded corners. */
function elbow(x1: number, y1: number, x2: number, y2: number, ym: number) {
  if (Math.abs(x1 - x2) < 1) return `M${x1} ${y1} V${y2}`;
  const r = Math.min(8, Math.abs(x2 - x1) / 2, (y2 - ym) / 1.5);
  const dir = x2 > x1 ? 1 : -1;
  return [
    `M${x1} ${y1}`,
    `V${ym - r}`,
    `Q${x1} ${ym} ${x1 + dir * r} ${ym}`,
    `H${x2 - dir * r}`,
    `Q${x2} ${ym} ${x2} ${ym + r}`,
    `V${y2}`,
  ].join(" ");
}

/** A puzzle's number, as shown in the editor ("Puzzle 4") and on the map; 0 for other steps. */
export function puzzleNumber(n: ResearchNode): number {
  if (n.kind !== "level") return 0;
  const level = levelById(n.ref);
  return level ? LEVELS.indexOf(level) + 1 : 0;
}

/**
 * The single step Home, the map and a solved puzzle's "Next" button all point at: the
 * lowest-numbered open puzzle, else the first objective (lessons, workshop goals, orders).
 */
export function nextStep(
  state: Map<string, string>,
  objectives: ResearchNode[],
): ResearchNode | undefined {
  const open = NODES.filter((n) => n.kind === "level" && state.get(n.id) === "available" && puzzleNumber(n) > 0).sort(
    (a, b) => puzzleNumber(a) - puzzleNumber(b),
  );
  return open[0] ?? objectives[0];
}
