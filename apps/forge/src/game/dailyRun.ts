import { shortestRoute, startRun, tracks } from "./pixelRun";
import { packCartridge } from "./cartridge";

export const utcDay = (time = Date.now()) => Math.floor(time / 86400000);
const boards = new Map<number, DailyBoard>();
export interface DailyBoard {
  day: number;
  code: string;
  par: number;
  cells: string;
}

// Daily boards have no server clock or network dependency. The cartridge
// itself travels in the URL so it remains playable even years later.
export function dailyBoard(day: number): DailyBoard {
  const cached = boards.get(day);
  if (cached) return cached;
  let state = (Math.imul(day, 0x9e3779b1) ^ 0xa511e9b3) >>> 0;
  function pick(n: number) {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return Math.floor((n * state) / 4294967296);
  }
  function save(cells: string, par: number) {
    const code = packCartridge(cells.match(/.{9}/g)!)!;
    const board = { day, code, par, cells };
    if (boards.size >= 14) boards.delete(boards.keys().next().value!);
    boards.set(day, board);
    return board;
  }
  for (let attempt = 0; attempt < 64; attempt++) {
    // A closed divider forces at least one real inversion. The opening
    // can't be bypassed, even if a generated wall blocks another lane.
    const split = 3 + pick(3);
    const cells = Array<string>(45).fill(".");
    const gate = pick(5);
    for (let y = 0; y < 5; y++) cells[y * 9 + split] = y === gate ? "0" : "#";
    cells[pick(5) * 9 + pick(split)] = "@";
    cells[pick(5) * 9 + split + 1 + pick(8 - split)] = "*";
    const empty = cells.flatMap((c, i) => (c === "." ? [i] : []));
    for (const tile of "**11####") {
      const spot = empty.splice(pick(empty.length), 1)[0]!;
      cells[spot] = tile;
    }
    const rows = cells.join("").match(/.{9}/g)!;
    if (pick(2)) rows.reverse();
    if (pick(2))
      for (let y = 0; y < rows.length; y++) rows[y] = Array.from(rows[y]!).reverse().join("");
    const maps = [rows.join("")];
    const best = shortestRoute(startRun(0, maps), maps);
    if (best && best.length >= 6 && best.length <= 14) return save(maps[0]!, best.length);
  }
  // Bound the search even on dates outside the tested calendar.
  const map = tracks[6]!;
  return save(map, shortestRoute(startRun(0, [map]), [map])!.length);
}
export function recentBoards(today: number) {
  return Array.from({ length: 7 }, (_, i) => dailyBoard(today - i));
}
