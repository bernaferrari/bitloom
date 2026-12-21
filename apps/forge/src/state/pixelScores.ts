import { controls, recordMoves } from "../game/consoleProgram";
import { tracks, moveRun, startRun, type Run } from "../game/pixelRun";
export const saveKey = "forge:pixel-run:1";
export function readScore() {
  try {
    const record = JSON.parse(localStorage.getItem(saveKey) ?? "null");
    return tracks.map((_, i) =>
      Number.isSafeInteger(record?.[i]) && record[i] > 0 ? Number(record[i]) : 0,
    );
  } catch {
    return tracks.map(() => 0);
  }
}

// Replay the player's inputs instead of trusting stored positions or scores.
const bookmark = "logigood:pixel-run:resume:1";
export function readRun(installed: boolean): Run | undefined {
  try {
    const saved = JSON.parse(localStorage.getItem(bookmark) ?? "null");
    if (
      !saved ||
      saved.installed !== installed ||
      !Number.isInteger(saved.board) ||
      !tracks[saved.board] ||
      typeof saved.path !== "string" ||
      !/^[0-4]{1,63}$/.test(saved.path)
    )
      return;
    let run = startRun(saved.board);
    for (const digit of saved.path) {
      const next = moveRun(run, controls[Number(digit)]!);
      if (next === run || !next.bolts.length) return;
      run = next;
    }
    return run;
  } catch {
    return;
  }
}
export function writeRun(run: Run, installed: boolean) {
  const path = run.bolts.length && recordMoves(run)?.commands.join("");
  try {
    if (path) localStorage.setItem(bookmark, JSON.stringify({ board: run.board, path, installed }));
    else localStorage.removeItem(bookmark);
  } catch {
    // Storage can be disabled. The board is still playable in memory.
  }
}
