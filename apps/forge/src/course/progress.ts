/** Lightweight course progress storage (no widget code), shared by the home page and the course. */
const KEY = "forge:course";

export function readDone(): Record<string, boolean> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}");
  } catch {
    return {};
  }
}

export function markDone(id: string) {
  const d = readDone();
  d[id] = true;
  try {
    localStorage.setItem(KEY, JSON.stringify(d));
  } catch {
    /* ignore */
  }
}

export const doneCount = () => Object.keys(readDone()).length;
