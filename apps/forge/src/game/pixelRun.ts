export type Signal = 0 | 1;
export type Invert = (bit: Signal) => Signal;
export const columns = 9;
export const tracks = [
  ["@..*.....", "...###...", "........*", "...###...", "........."],
  ["..*...*..", ".##...##.", "....@....", ".##...##.", "..*...*.."],
  [".#.*.....", "#...#...*", ".*.....##", "...#.....", "@........"],
  ["@...0..*.", "#..###...", "........*", "...###...", "...*1...."],
  [".....*..#", ".........", "....#.##.", "....*0..#", "*1..*.#@."],
  ["##.0.#.*.", ".#......*", ".....#.#@", ".....0...", "1..*#.*.."],
  ["..#@....*", "#.#.#....", ".1.#..*..", "...#.0#..", "...*1.*0#"],
  ["..0....*#", "#.*...1*#", "@.#.##*1.", "..#..*0..", "..#..#..."],
].map((rows) => rows.join(""));

export const firstGateBoard = tracks.findIndex((track) => /[01]/.test(track));

/** Let builders try their inverter straight away. The next victory returns
 * them to the earliest unfinished board, keeping the full sequence playable. */
export function openingBoard(scores: readonly number[], installed: boolean) {
  if (installed && !scores[firstGateBoard]) return firstGateBoard;
  const first = scores.indexOf(0);
  if (first !== -1) return first;
  // Once all boards are clear, revisit the closest personal best to a perfect route.
  const targets = routeTargets();
  let best = Infinity;
  let next = 0;
  scores.forEach((score, i) => {
    const gap = score - targets[i]!;
    if (gap > 0 && gap < best) {
      next = i;
      best = gap;
    }
  });
  return next;
}

interface Snapshot {
  position: number;
  bit: Signal;
  bolts: number[];
  moves: number;
}
export interface Run extends Snapshot {
  board: number;
  previous: Snapshot[];
}

export function startRun(board = 0, maps = tracks): Run {
  const cells = maps[board]!;
  return {
    board,
    position: cells.indexOf("@"),
    bit: 1,
    moves: 0,
    previous: [],
    bolts: Array.from(cells, (cell, i) => (cell === "*" ? i : -1)).filter((i) => i >= 0),
  };
}

const direction = new Map([
  ["up", -columns],
  ["down", columns],
  ["left", -1],
  ["right", 1],
]);
const normalInvert: Invert = (bit) => (bit === 1 ? 0 : 1);

/** Each press slides until an edge, a block, or a mismatched logic gate. */
export function moveRun(run: Run, key: string, invert: Invert = normalInvert, maps = tracks): Run {
  const { board, previous, ...snapshot } = run;
  if (!run.bolts.length) {
    if (key === "a") return startRun((board + 1) % maps.length, maps);
    return key === "b" ? startRun(board, maps) : run;
  }
  if (key === "b") {
    const last = previous.at(-1);
    if (last) return { ...last, board, previous: previous.slice(0, -1) };
    // A long run keeps at most 64 snapshots. Undo can always get back to the start.
    return run.moves ? startRun(board, maps) : run;
  }
  const cells = maps[board]!;
  let { position, bit, bolts } = run;
  if (key === "a") {
    bit = invert(bit);
    if (bit === run.bit) return run;
  } else {
    const step = direction.get(key);
    if (!step) return run;
    for (;;) {
      const next = position + step;
      const cell = cells[next];
      if (!cell || cell === "#" || cell === String(1 - bit)) break;
      if (Math.abs(step) === 1 && Math.floor(position / columns) !== Math.floor(next / columns))
        break;
      position = next;
      if (bolts.includes(next)) bolts = bolts.filter((b) => b !== next);
    }
    if (position === run.position) return run;
  }
  return {
    board,
    position,
    bit,
    bolts,
    moves: run.moves + 1,
    previous: [...previous.slice(-63), snapshot],
  };
}

/** A board is valid only if one continuous run can collect all of its charges.
 * Eight charges bounds the search to 45 positions × 2 bit states × 256 masks. */
export function isPlayable(rows: readonly string[]): boolean {
  if (rows.length !== 5 || rows.some((r) => !/^[@.#*01]{9}$/.test(r))) return false;
  const cells = rows.join("");
  if (cells.split("@").length !== 2) return false;
  const maps = [cells];
  const first = startRun(0, maps);
  if (!first.bolts.length || first.bolts.length > 8) return false;
  return shortestRoute(first, maps) !== undefined;
}

interface SearchNode {
  run: Run;
  parent?: SearchNode;
  key: string;
}

// Slides and flips all cost one press. Without undo, neither the score nor
// the path taken to a position changes the moves available from it.
const stateId = (run: Run) => [run.position, run.bit, ...run.bolts].join(",");

/** Return the fewest remaining presses, or undefined if this position is trapped. */
export function shortestRoute(run: Run, maps = tracks): string[] | undefined {
  if (!run.bolts.length) return [];
  const queue: SearchNode[] = [{ run: { ...run, previous: [] }, key: "" }];
  const seen = new Set([stateId(run)]);
  const keys = [...direction.keys(), "a"];
  for (const node of queue) {
    for (const key of keys) {
      const dest = moveRun(node.run, key, normalInvert, maps);
      if (dest === node.run) continue;
      if (!dest.bolts.length) {
        const route = [key];
        for (let step = node; step.parent; step = step.parent) route.push(step.key);
        return route.reverse();
      }
      const id = stateId(dest);
      if (seen.has(id)) continue;
      seen.add(id);
      dest.previous = [];
      queue.push({ run: dest, parent: node, key });
    }
  }
  return undefined;
}

let targets: number[] | undefined;
export function routeTargets(): readonly number[] {
  return (targets ??= tracks.map((_, i) => shortestRoute(startRun(i))!.length));
}
