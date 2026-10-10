/** Stars per programming puzzle (0 = unsolved). Shared by the program lab and the research tree. */
const STARS_KEY = "forge:cpu8:stars";

export function readProgramStars(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(STARS_KEY) ?? "{}");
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
