/** Stars per programming puzzle (0 = unsolved). Shared by the program lab and the research tree. */
const STARS_KEY = "forge:cpu8:stars";

export function readProgramStars(): Record<string, number> {
  try {
    const saved = JSON.parse(localStorage.getItem(STARS_KEY) ?? "{}");
    if (saved === null || typeof saved !== "object" || Array.isArray(saved)) return {};
    return Object.fromEntries(Object.entries(saved).filter((entry): entry is [string, number] => {
      const score = entry[1];
      return typeof score === "number" && Number.isInteger(score) && score >= 1 && score <= 3;
    }));
  } catch {
    return {};
  }
}

/** Keep the best result; returns true when it improved. */
export function saveProgramStars(id: string, stars: number): boolean {
  const all = readProgramStars();
  if ((all[id] ?? 0) >= stars) return false;
  all[id] = stars;
  try {
    localStorage.setItem(STARS_KEY, JSON.stringify(all));
  } catch {
    /* ignore */
  }
  return true;
}

export type ProgramState = "done" | "open" | "locked";

/**
 * Programs open one after another, never out of order: a program is open when the one before it
 * is solved and the Puzzle map has opened it too (`mapOpen`). Solved programs always stay open.
 */
export function programStates(ids: string[], stars: Record<string, number>, mapOpen: (id: string) => boolean): ProgramState[] {
  const out: ProgramState[] = [];
  ids.forEach((id, i) => {
    if (stars[id]) out.push("done");
    else if ((i === 0 || out[i - 1] === "done") && mapOpen(id)) out.push("open");
    else out.push("locked");
  });
  return out;
}

const BOOKMARK = "forge:cpu8:last";

export function rememberProgram(id: string) {
  try {
    localStorage.setItem(BOOKMARK, id);
  } catch {
    // A private window can still play without a bookmark.
  }
}

export function resumeProgram(ids: string[], states: ProgramState[]) {
  try {
    const saved = localStorage.getItem(BOOKMARK);
    const index = ids.findIndex((id) => id === saved);
    if (index >= 0 && states[index] !== "locked") return index;
  } catch {
    // Reopen at the first available lesson.
  }
  return Math.max(0, states.indexOf("open"));
}
