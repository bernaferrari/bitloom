import { LEVELS, levelById, type Level } from "./levels";
import { nodeById } from "./research";

/**
 * The one ordered list of puzzles every screen numbers from ("Puzzle 12" on the map, in the
 * puzzle's top bar, on Home's Continue and in share banners).
 *
 * It is the campaign's play order (LEVELS), except that a puzzle another puzzle needs — directly,
 * or through a lesson, a workshop goal or an order — is pulled in just before it, and is shown in
 * that puzzle's chapter. So the numbers always follow the order you can actually unlock them in.
 * Level ids and saved progress are untouched; only the displayed number and chapter derive from here.
 */

export interface PuzzleStop {
  level: Level;
  /** Research node id: `lv-<level id>`. */
  id: string;
  /** 1-based puzzle number. */
  number: number;
  /** 0-based chapter the puzzle is shown in (as in CHAPTERS). */
  chapter: number;
}

let cached: PuzzleStop[] | null = null;
let byLevel: Map<string, PuzzleStop> | null = null;

/** The nearest puzzles a node needs: its level deps, and the level deps behind any lesson, goal or order it needs. */
function neededPuzzles(nodeId: string): Level[] {
  const out = new Set<Level>();
  const seen = new Set<string>();
  const walk = (id: string) => {
    for (const d of nodeById(id)?.deps ?? []) {
      if (seen.has(d)) continue;
      seen.add(d);
      const dep = nodeById(d);
      if (!dep) continue;
      if (dep.kind === "level") {
        const level = levelById(dep.ref);
        if (level) out.add(level);
      } else walk(d);
    }
  };
  walk(nodeId);
  return [...out].sort((a, b) => LEVELS.indexOf(a) - LEVELS.indexOf(b));
}

export function puzzleSequence(): PuzzleStop[] {
  if (cached) return cached;
  const out: PuzzleStop[] = [];
  const placed = new Set<string>();
  const place = (level: Level, chapter: number) => {
    if (placed.has(level.id)) return;
    placed.add(level.id);
    for (const need of neededPuzzles(`lv-${level.id}`)) place(need, Math.min(chapter, need.chapter));
    out.push({ level, id: `lv-${level.id}`, number: out.length + 1, chapter });
  };
  for (const level of LEVELS) place(level, level.chapter);
  cached = out;
  byLevel = new Map(out.map((s) => [s.level.id, s]));
  return out;
}

/** "Puzzle N" for a level id; 0 when it is not a campaign puzzle. */
export function puzzleNumberOf(levelId: string | undefined): number {
  if (!levelId) return 0;
  puzzleSequence();
  return byLevel!.get(levelId)?.number ?? 0;
}

/** The chapter a puzzle is shown in on the map. */
export function puzzleChapterOf(levelId: string): number {
  puzzleSequence();
  return byLevel!.get(levelId)?.chapter ?? levelById(levelId)?.chapter ?? 0;
}

/**
 * A puzzle's id in mono, chapter and place in that chapter: "02.03" is the third puzzle shown in
 * chapter 2 (chapters counted from 1). Empty when the level is not a campaign puzzle.
 */
export function puzzleCodeOf(levelId: string | undefined): string {
  if (!levelId) return "";
  const stop = (puzzleSequence(), byLevel!.get(levelId));
  if (!stop) return "";
  const index = cached!.filter((s) => s.chapter === stop.chapter && s.number <= stop.number).length;
  return `${String(stop.chapter + 1).padStart(2, "0")}.${String(index).padStart(2, "0")}`;
}
