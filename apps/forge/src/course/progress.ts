import { getProgress } from "../state/storage";
import type { Section, Topic } from "./syllabus";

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

/** A lesson step is done when you finished it here, or solved the puzzle it sends you to. */
export function sectionDone(topic: Topic, s: Pick<Section, "id" | "lab">, done: Record<string, boolean> = readDone(), solved = getProgress()) {
  if (done[`${topic.id}/${s.id}`]) return true;
  return !!(s.lab?.level && solved[s.lab.level]);
}
