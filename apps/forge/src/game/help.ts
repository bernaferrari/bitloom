import { ASSISTED_FROM } from "./hints";

/**
 * What help a player has seen, kept in localStorage (under "forge:*", so saves and profiles
 * carry it): the furthest hint rung per level, whether a level's solve used real help, and
 * which parts have had their "Try it" moment.
 */

const HINTS = "forge:hints";
const ASSISTED = "forge:assisted";
const TRIED = "forge:tried";

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* quota or private mode */
  }
}

/** Furthest rung revealed for a level (0-based), or -1 if the hint was never opened. */
export function hintReached(levelId: string): number {
  return read<Record<string, number>>(HINTS, {})[levelId] ?? -1;
}

export function revealHint(levelId: string, rung: number) {
  const all = read<Record<string, number>>(HINTS, {});
  if ((all[levelId] ?? -1) >= rung) return;
  all[levelId] = rung;
  write(HINTS, all);
}

/** True when the hints seen so far count as help (rung 3 or 4). */
export const usedHelp = (levelId: string) => hintReached(levelId) >= ASSISTED_FROM;

export function isAssisted(levelId: string): boolean {
  return !!read<Record<string, boolean>>(ASSISTED, {})[levelId];
}

/** Record a solve. A solve without help clears an earlier "with help" mark; help never removes one. */
export function recordSolve(levelId: string, assisted: boolean) {
  const all = read<Record<string, boolean>>(ASSISTED, {});
  if (assisted && all[levelId] === false) return;
  all[levelId] = assisted;
  write(ASSISTED, all);
}

export function hasTried(part: string): boolean {
  return read<string[]>(TRIED, []).includes(part);
}

export function markTried(part: string) {
  const all = read<string[]>(TRIED, []);
  if (!all.includes(part)) write(TRIED, [...all, part]);
}
